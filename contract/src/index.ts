// @ts-nocheck
// This file is part of midnightntwrk/example-salary.
// Copyright (C) Midnight Foundation
// SPDX-License-Identifier: Apache-2.0

import { CompiledContract } from "@midnight-ntwrk/midnight-js-protocol/compact-js";

export * from "./managed/salary/contract/index.js";
export * from "./witnesses.js";

import * as CompiledSalaryContract from "./managed/salary/contract/index.js";
import * as Witnesses from "./witnesses.js";

export const CompiledSalaryContractContract = CompiledContract.make<
  CompiledSalaryContract.Contract<Witnesses.SalaryPrivateState>
>("Salary", CompiledSalaryContract.Contract<Witnesses.SalaryPrivateState>).pipe(
  CompiledContract.withWitnesses(Witnesses.witnesses),
  CompiledContract.withCompiledFileAssets("./managed/salary"),
);
