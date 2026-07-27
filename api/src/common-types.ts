// @ts-nocheck
// This file is part of midnightntwrk/example-salary.
// Copyright (C) Midnight Foundation
// SPDX-License-Identifier: Apache-2.0

import { type MidnightProviders } from '@midnight-ntwrk/midnight-js-types';
import { type FoundContract } from '@midnight-ntwrk/midnight-js-contracts';
import type { VerificationStatus, Contract, Witnesses } from '../../contract/src/managed/salary/contract/index.js';
import type { SalaryPrivateState } from '../../contract/src/witnesses.js';

export const salaryPrivateStateKey = 'salaryPrivateState';
export type PrivateStateId = typeof salaryPrivateStateKey;

export type PrivateStates = {
  readonly salaryPrivateState: SalaryPrivateState;
};

export type SalaryContract = Contract<SalaryPrivateState, Witnesses<SalaryPrivateState>>;

export type SalaryCircuitKeys = Exclude<keyof SalaryContract['impureCircuits'], number | symbol>;

export type SalaryProviders = MidnightProviders<SalaryCircuitKeys, PrivateStateId, SalaryPrivateState>;

export type DeployedSalaryContract = FoundContract<SalaryContract>;

export type SalaryDerivedState = {
  readonly status: VerificationStatus;
  readonly threshold: bigint;
  readonly isOwner: boolean;
};
