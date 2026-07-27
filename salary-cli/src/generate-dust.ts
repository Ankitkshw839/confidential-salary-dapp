// This file is part of midnightntwrk/example-salary.
// Copyright (C) Midnight Foundation
// SPDX-License-Identifier: Apache-2.0
// Licensed under the Apache License, Version 2.0 (the "License");
// You may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

// import { webcrypto } from 'crypto';

import { type WalletFacade } from '@midnight-ntwrk/wallet-sdk-facade';
import { createKeystore, UnshieldedWalletState } from '@midnight-ntwrk/wallet-sdk-unshielded-wallet';
import { Logger } from 'pino';
import { HDWallet, Roles } from '@midnight-ntwrk/wallet-sdk-hd';
import { getNetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import * as rx from 'rxjs';

export const getUnshieldedSeed = (seed: string): Uint8Array<ArrayBufferLike> => {
  const seedBuffer = Buffer.from(seed, 'hex');
  const hdWalletResult = HDWallet.fromSeed(seedBuffer);

  const { hdWallet } = hdWalletResult as {
    type: 'seedOk';
    hdWallet: HDWallet;
  };

  const derivationResult = hdWallet.selectAccount(0).selectRole(Roles.NightExternal).deriveKeyAt(0);

  if (derivationResult.type === 'keyOutOfBounds') {
    throw new Error('Key derivation out of bounds');
  }

  return derivationResult.key;
};

export const generateDust = async (
  logger: Logger,
  walletSeed: string,
  unshieldedState: UnshieldedWalletState,
  walletFacade: WalletFacade,
) => {
  let dustState;
  const syncTimeoutMs = 5 * 60 * 1000;
  const syncStartTime = Date.now();
  while (Date.now() - syncStartTime < syncTimeoutMs) {
    dustState = await rx.firstValueFrom(walletFacade.dust.state.pipe(rx.first()));
    if (dustState) {
      break;
    }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  if (!dustState) {
    throw new Error("Failed to get dust state");
  }

  if (dustState.balance(new Date()) > 0n) {
    logger.info(`Dust wallet already funded with balance: ${dustState.balance(new Date())}. Skipping dust generation.`);
    return;
  }
  
  const networkId = getNetworkId();
  const unshieldedKeystore = createKeystore(getUnshieldedSeed(walletSeed), networkId);
  let txId = 'unknown';
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const currentUnshieldedState = await rx.firstValueFrom(walletFacade.unshielded.state.pipe(rx.first()));
      const utxos = currentUnshieldedState.availableCoins.filter((coin) => !coin.meta.registeredForDustGeneration);

      if (utxos.length === 0) {
        logger.info('No unregistered UTXOs found for dust generation.');
        return;
      }

      logger.info(`Generating dust with ${utxos.length} UTXOs (attempt ${attempt})...`);

      const recipe = await walletFacade.registerNightUtxosForDustGeneration(
        utxos,
        unshieldedKeystore.getPublicKey(),
        (payload) => unshieldedKeystore.signData(payload),
        dustState.address,
      );
      const transaction = await walletFacade.finalizeRecipe(recipe);
      txId = await walletFacade.submitTransaction(transaction);
      break; // Success!
    } catch (err) {
      if (attempt === 5) {
        logger.warn(`Dust generation submission failed after 5 attempts: ${err}. Proceeding to wait for dust just in case...`);
        break;
      }
      logger.warn(`Dust generation submission failed (attempt ${attempt}/5): ${err}. Retrying in 5 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  logger.info(`Dust generation transaction submitted with txId: ${txId}. Waiting for dust...`);

  let dustBalance = 0n;
  const pollIntervalMs = 15000;
  const maxAttempts = 20;

  for (let i = 0; i < maxAttempts; i++) {
    try {
      const currentDustState = await rx.firstValueFrom(walletFacade.dust.state.pipe(rx.first()));
      if (currentDustState) {
         dustBalance = currentDustState.balance(new Date());
         if (dustBalance > 0n) {
           break;
         }
      }
    } catch (err) {
      logger.debug(`Error polling dust state: ${err}`);
    }
    await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
  }
  
  if (dustBalance === 0n) {
    throw new Error('Timeout waiting for dust generation');
  }

  logger.info(`Receiver dust balance after generation: ${dustBalance}`);

  return txId;
};
