// @ts-nocheck
// This file is part of midnightntwrk/example-salary.
// Copyright (C) Midnight Foundation
// SPDX-License-Identifier: Apache-2.0

import * as Salary from '../../contract/src/managed/salary/contract/index.js';

import { type ContractAddress, convertFieldToBytes } from '@midnight-ntwrk/midnight-js-protocol/compact-runtime';
import { type Logger } from 'pino';
import {
  type SalaryDerivedState,
  type SalaryContract,
  type SalaryProviders,
  type DeployedSalaryContract,
  salaryPrivateStateKey,
} from './common-types.js';
import { CompiledSalaryContractContract } from '../../contract/src/index.js';
import * as utils from './utils/index.js';
import { deployContract, findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { combineLatest, map, tap, from, type Observable } from 'rxjs';
import { toHex } from '@midnight-ntwrk/midnight-js-utils';
import { SalaryPrivateState, createSalaryPrivateState } from '../../contract/src/witnesses.js';

export interface DeployedSalaryAPI {
  readonly deployedContractAddress: ContractAddress;
  readonly state$: Observable<SalaryDerivedState>;

  requestVerification: (threshold: bigint) => Promise<void>;
  verifySalary: () => Promise<void>;
  rejectVerification: () => Promise<void>;
}

export class SalaryAPI implements DeployedSalaryAPI {
  private constructor(
    public readonly deployedContract: DeployedSalaryContract,
    providers: SalaryProviders,
    private readonly logger?: Logger,
  ) {
    this.deployedContractAddress = deployedContract.deployTxData.public.contractAddress;
    providers.privateStateProvider.setContractAddress(this.deployedContractAddress);
    this.state$ = combineLatest(
      [
        providers.publicDataProvider.contractStateObservable(this.deployedContractAddress, { type: 'latest' }).pipe(
          map((contractState) => Salary.ledger(contractState.data)),
          tap((ledgerState) =>
            logger?.trace({
              ledgerStateChanged: {
                ledgerState: {
                  ...ledgerState,
                  status: ledgerState.status,
                  threshold: ledgerState.threshold.toString(),
                  owner: toHex(ledgerState.owner),
                },
              },
            }),
          ),
        ),
        from(providers.privateStateProvider.get(salaryPrivateStateKey) as Promise<SalaryPrivateState>),
      ],
      (ledgerState, privateState) => {
        const hashedSecretKey = Salary.pureCircuits.publicKey(privateState.secretKey);

        return {
          status: ledgerState.status,
          threshold: ledgerState.threshold,
          isOwner: toHex(ledgerState.owner) === toHex(hashedSecretKey),
        };
      },
    );
  }

  readonly deployedContractAddress: ContractAddress;
  readonly state$: Observable<SalaryDerivedState>;

  async requestVerification(threshold: bigint): Promise<void> {
    this.logger?.info(`requestVerification: threshold=${threshold}`);
    const txData = await this.deployedContract.callTx.requestVerification(threshold);
    this.logger?.trace({
      transactionAdded: {
        circuit: 'requestVerification',
        txHash: txData.public.txHash,
        blockHeight: txData.public.blockHeight,
      },
    });
  }

  async verifySalary(): Promise<void> {
    this.logger?.info('verifySalary');
    const txData = await this.deployedContract.callTx.verifySalary();
    this.logger?.trace({
      transactionAdded: {
        circuit: 'verifySalary',
        txHash: txData.public.txHash,
        blockHeight: txData.public.blockHeight,
      },
    });
  }

  async rejectVerification(): Promise<void> {
    this.logger?.info('rejectVerification');
    const txData = await this.deployedContract.callTx.rejectVerification();
    this.logger?.trace({
      transactionAdded: {
        circuit: 'rejectVerification',
        txHash: txData.public.txHash,
        blockHeight: txData.public.blockHeight,
      },
    });
  }

  static async deploy(providers: SalaryProviders, logger?: Logger): Promise<SalaryAPI> {
    logger?.info('deployContract');

    const deployedSalaryContract = await deployContract(providers, {
      compiledContract: CompiledSalaryContractContract,
      privateStateId: salaryPrivateStateKey,
      initialPrivateState: createSalaryPrivateState(utils.randomBytes(32), 100000n),
    });

    logger?.trace({
      contractDeployed: {
        finalizedDeployTxData: deployedSalaryContract.deployTxData.public,
      },
    });

    return new SalaryAPI(deployedSalaryContract, providers, logger);
  }

  static async join(providers: SalaryProviders, contractAddress: ContractAddress, logger?: Logger): Promise<SalaryAPI> {
    logger?.info({
      joinContract: {
        contractAddress,
      },
    });

    const deployedSalaryContract = await findDeployedContract<SalaryContract>(providers, {
      contractAddress,
      compiledContract: CompiledSalaryContractContract,
      privateStateId: salaryPrivateStateKey,
      initialPrivateState: await SalaryAPI.getPrivateState(providers, contractAddress),
    });

    logger?.trace({
      contractJoined: {
        finalizedDeployTxData: deployedSalaryContract.deployTxData.public,
      },
    });

    return new SalaryAPI(deployedSalaryContract, providers, logger);
  }

  private static async getPrivateState(
    providers: SalaryProviders,
    contractAddress: ContractAddress,
  ): Promise<SalaryPrivateState> {
    providers.privateStateProvider.setContractAddress(contractAddress);
    const existingPrivateState = await providers.privateStateProvider.get(salaryPrivateStateKey);
    return existingPrivateState ?? createSalaryPrivateState(utils.randomBytes(32), 100000n);
  }
}

export * as utils from './utils/index.js';

export * from './common-types.js';
