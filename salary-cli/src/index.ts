// @ts-nocheck
/*
 * This file is part of example-salary.
 * Copyright (C) Midnight Foundation
 * SPDX-License-Identifier: Apache-2.0
 */

import { createInterface, type Interface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { WebSocket } from 'ws';
import {
  SalaryAPI,
  type SalaryDerivedState,
  salaryPrivateStateKey,
  type SalaryProviders,
  type DeployedSalaryContract,
  type PrivateStateId,
} from '../../api/src/index.js';
import { type WalletFacade } from '@midnight-ntwrk/wallet-sdk-facade';
import { ledger, type Ledger, VerificationStatus } from '../../contract/src/managed/salary/contract/index.js';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { type Logger } from 'pino';
import { type Config, StandaloneConfig } from './config.js';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { type ContractAddress } from '@midnight-ntwrk/midnight-js-protocol/compact-runtime';
import { assertIsContractAddress, toHex } from '@midnight-ntwrk/midnight-js-utils';
import { TestEnvironment } from '@midnight-ntwrk/testkit-js';
import { MidnightWalletProvider } from './midnight-wallet-provider.js';
import { randomBytes } from '../../api/src/utils/index.js';
import { unshieldedToken } from '@midnight-ntwrk/midnight-js-protocol/ledger';
import { syncWallet, waitForUnshieldedFunds } from './wallet-utils.js';
import { generateDust } from './generate-dust.js';
import { SalaryPrivateState } from '../../contract/src/witnesses.js';

// @ts-expect-error: It's needed to enable WebSocket usage through apollo
globalThis.WebSocket = WebSocket;

export const getSalaryLedgerState = async (
  providers: SalaryProviders,
  contractAddress: ContractAddress,
): Promise<Ledger | null> => {
  assertIsContractAddress(contractAddress);
  const contractState = await providers.publicDataProvider.queryContractState(contractAddress);
  return contractState != null ? ledger(contractState.data) : null;
};

const DEPLOY_OR_JOIN_QUESTION = `
You can do one of the following:
  1. Deploy a new salary verification contract
  2. Join an existing salary verification contract
  3. Exit
Which would you like to do? `;

const deployOrJoin = async (providers: SalaryProviders, rli: Interface, logger: Logger): Promise<SalaryAPI | null> => {
  let api: SalaryAPI | null = null;

  while (true) {
    const choice = await rli.question(DEPLOY_OR_JOIN_QUESTION);
    switch (choice) {
      case '1':
        api = await SalaryAPI.deploy(providers, logger);
        logger.info(`Deployed contract at address: ${api.deployedContractAddress}`);
        return api;
      case '2':
        api = await SalaryAPI.join(providers, await rli.question('What is the contract address (in hex)? '), logger);
        logger.info(`Joined contract at address: ${api.deployedContractAddress}`);
        return api;
      case '3':
        logger.info('Exiting...');
        return null;
      default:
        logger.error(`Invalid choice: ${choice}`);
    }
  }
};

const statusToString = (status: VerificationStatus): string => {
  switch (status) {
    case VerificationStatus.PENDING: return 'PENDING';
    case VerificationStatus.VERIFIED: return 'VERIFIED';
    case VerificationStatus.REJECTED: return 'REJECTED';
    default: return 'UNKNOWN';
  }
};

const displayLedgerState = async (
  providers: SalaryProviders,
  deployedSalaryContract: DeployedSalaryContract,
  logger: Logger,
): Promise<void> => {
  const contractAddress = deployedSalaryContract.deployTxData.public.contractAddress;
  const ledgerState = await getSalaryLedgerState(providers, contractAddress);
  if (ledgerState === null) {
    logger.info(`There is no salary contract deployed at ${contractAddress}`);
  } else {
    logger.info(`Current status is: '${statusToString(ledgerState.status)}'`);
    logger.info(`Current threshold is: ${ledgerState.threshold}`);
    logger.info(`Current owner is: '${toHex(ledgerState.owner)}'`);
  }
};

const displayPrivateState = async (providers: SalaryProviders, logger: Logger): Promise<void> => {
  const privateState = await providers.privateStateProvider.get(salaryPrivateStateKey);
  if (privateState === null) {
    logger.info(`There is no existing salary private state`);
  } else {
    logger.info(`Current secret key is: ${toHex(privateState.secretKey)}`);
    logger.info(`Current salary is: ${privateState.salary}`);
  }
};

const displayDerivedState = (ledgerState: SalaryDerivedState | undefined, logger: Logger) => {
  if (ledgerState === undefined) {
    logger.info(`No salary state currently available`);
  } else {
    logger.info(`Current status is: '${statusToString(ledgerState.status)}'`);
    logger.info(`Current threshold is: ${ledgerState.threshold}`);
    logger.info(`Current owner is: '${ledgerState.isOwner ? 'you' : 'not you'}'`);
  }
};

const MAIN_LOOP_QUESTION = `
You can do one of the following:
  1. Request salary verification (set threshold)
  2. Verify salary (prove salary >= threshold)
  3. Reject verification
  4. Display the current ledger state
  5. Display the current private state
  6. Display the current derived state
  7. Exit
Which would you like to do? `;

const mainLoop = async (providers: SalaryProviders, rli: Interface, logger: Logger): Promise<void> => {
  const salaryApi = await deployOrJoin(providers, rli, logger);
  if (salaryApi === null) {
    return;
  }
  let currentState: SalaryDerivedState | undefined;
  const stateObserver = {
    next: (state: SalaryDerivedState) => (currentState = state),
  };
  const subscription = salaryApi.state$.subscribe(stateObserver);
  try {
    while (true) {
      const choice = await rli.question(MAIN_LOOP_QUESTION);
      try {
        switch (choice) {
          case '1': {
            const thresholdStr = await rli.question(`What is the minimum salary threshold? `);
            await salaryApi.requestVerification(BigInt(thresholdStr));
            break;
          }
          case '2':
            await salaryApi.verifySalary();
            break;
          case '3':
            await salaryApi.rejectVerification();
            break;
          case '4':
            await displayLedgerState(providers, salaryApi.deployedContract, logger);
            break;
          case '5':
            await displayPrivateState(providers, logger);
            break;
          case '6':
            displayDerivedState(currentState, logger);
            break;
          case '7':
            logger.info('Exiting...');
            return;
          default:
            logger.error(`Invalid choice: ${choice}`);
        }
      } catch (e) {
        logError(logger, e);
        logger.info('Returning to main menu...');
      }
    }
  } finally {
    subscription.unsubscribe();
  }
};

const GENESIS_MINT_WALLET_SEED = '0000000000000000000000000000000000000000000000000000000000000001';

const WALLET_LOOP_QUESTION = `
You can do one of the following:
  1. Build a fresh wallet
  2. Build wallet from a seed
  3. Exit
Which would you like to do? `;

const buildWallet = async (config: Config, rli: Interface, logger: Logger): Promise<string | undefined> => {
  if (config instanceof StandaloneConfig) {
    return GENESIS_MINT_WALLET_SEED;
  }
  while (true) {
    const choice = await rli.question(WALLET_LOOP_QUESTION);
    switch (choice) {
      case '1':
        return toHex(randomBytes(32));
      case '2':
        return await rli.question('Enter your wallet seed: ');
      case '3':
        logger.info('Exiting...');
        return undefined;
      default:
        logger.error(`Invalid choice: ${choice}`);
    }
  }
};

export const run = async (config: Config, testEnv: TestEnvironment, logger: Logger): Promise<void> => {
  const rli = createInterface({ input, output, terminal: true });
  const providersToBeStopped: MidnightWalletProvider[] = [];
  try {
    const envConfiguration = await testEnv.start();
    logger.info(`Environment started with configuration: ${JSON.stringify(envConfiguration)}`);
    const seed = await buildWallet(config, rli, logger);
    if (seed === undefined) {
      return;
    }
    const walletProvider = await MidnightWalletProvider.build(logger, envConfiguration, seed);
    providersToBeStopped.push(walletProvider);
    const walletFacade: WalletFacade = walletProvider.wallet;

    await walletProvider.start();

    const unshieldedState = await waitForUnshieldedFunds(logger, walletFacade, envConfiguration, unshieldedToken());
    const nightBalance = unshieldedState.balances[unshieldedToken().raw];
    if (nightBalance === undefined) {
      logger.info('No funds received, exiting...');
      return;
    }
    logger.info(`Your NIGHT wallet balance is: ${nightBalance}`);

    if (config.generateDust) {
      const dustGeneration = await generateDust(logger, seed, unshieldedState, walletFacade);
      if (dustGeneration) {
        logger.info(`Submitted dust generation registration transaction: ${dustGeneration}`);
        await syncWallet(logger, walletFacade);
      }
    }

    const zkConfigProvider = new NodeZkConfigProvider<'requestVerification' | 'verifySalary' | 'rejectVerification'>(config.zkConfigPath);
    const providers: SalaryProviders = {
      privateStateProvider: levelPrivateStateProvider<PrivateStateId, SalaryPrivateState>({
        privateStateStoreName: config.privateStateStoreName,
        signingKeyStoreName: `${config.privateStateStoreName}-signing-keys`,
        privateStoragePasswordProvider: () => {
          return 'Salary-Test-2026!';
        },
        accountId: seed,
      }),
      publicDataProvider: indexerPublicDataProvider(envConfiguration.indexer, envConfiguration.indexerWS),
      zkConfigProvider: zkConfigProvider,
      proofProvider: httpClientProofProvider(envConfiguration.proofServer, zkConfigProvider),
      walletProvider: walletProvider,
      midnightProvider: walletProvider,
    };
    await mainLoop(providers, rli, logger);
  } catch (e) {
    logError(logger, e);
    logger.info('Exiting...');
  } finally {
    for (const provider of providersToBeStopped) {
      logger.info('Stopping wallet...');
      await provider.stop();
    }
    logger.info('Stopping test environment...');
    testEnv.shutdown();
    rli.close();
  }
};

const logError = (logger: Logger, e: unknown): void => {
  if (e instanceof Error) {
    logger.error(`Found error '${e.message}'`);
  } else {
    logger.error(`Found error '${JSON.stringify(e)}'`);
  }
};
