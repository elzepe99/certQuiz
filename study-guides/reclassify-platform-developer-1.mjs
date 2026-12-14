// Independent re-classification of the Platform Developer deck against the
// OFFICIAL exam outline (help article 005298965, "Salesforce Certified Platform
// Developer", Summer '25 alignment, four domains, 21 sub-objectives), assigned by
// reading each question's stem and keyed answer, not its _cat.
//
// The deck's _cat tags already use the four domain names; this file goes one level
// deeper and places every question on a SUB-OBJECTIVE, because the domain counts
// alone hide where the gaps are. Sub-objective codes:
//
//   DF1  multi-tenant concepts, MVC, Lightning Component Framework
//   DF2  declarative vs programmatic, governor limits, formula fields, roll-ups
//   DF3  data model: objects, fields, relationships, external IDs
//   DF4  Agentforce for Developers: use cases and limitations
//   PAL1 declarative process automation capabilities
//   PAL2 variables, constants, methods, modifiers, interfaces
//   PAL3 Apex control flow
//   PAL4 SOSL, SOQL and DML: write them and know what they return
//   PAL5 best practices for Apex classes and triggers
//   PAL6 governor limits and their effect on a transaction
//   PAL7 transactions, save order of execution, recursion and cascading
//   PAL8 exception handling, custom exceptions
//   PAL9 declarative and Apex together
//   UI1  UI and data-access security vulnerabilities
//   UI2  display custom UI: Lightning components, Flow, Visualforce
//   UI3  LWC use cases, framework, benefits, events
//   UI4  Apex for page components: Lightning components, Flow, Agentforce
//   TDD1 tests for triggers, controllers, classes and flows; test data
//   TDD2 developer tools: Salesforce DX, Salesforce CLI, Developer Console
//   TDD3 debugging and monitoring: flows, performance, async and batch jobs
//   TDD4 environments and deployment of code and configuration
//
// Boundary rules: an item about WHICH tool/automation to pick is PAL1 unless it
// pairs Apex with a declarative tool (PAL9). An LWC form item is UI1 when the
// question turns on field-level security, UI2 otherwise. Callout items are filed
// by the Apex skill they test even though the exam calls integration out of scope.
//
//   node study-guides/reclassify-platform-developer-1.mjs

export const SUB = {
  // --- Developer Fundamentals ---------------------------------------------------
  '569fb2d1':'DF1', '0b92571d':'DF1',
  'e47e8ba8':'DF2', 'f272f8b8':'DF2', 'c6fdd883':'DF2', '69e1830e':'DF2',
  'bed6c8ec':'DF3', 'f2d9b8b1':'DF3', 'f9c3c101':'DF3', '7d42bd3c':'DF3', 'cfb14b6f':'DF3',
  '3b564689':'DF3', 'd14e7f5e':'DF3', 'e74a8056':'DF3', '856b5099':'DF3', '83037c67':'DF3',

  // --- Process Automation and Logic --------------------------------------------
  '51a4a168':'PAL1', '82289f30':'PAL1', '2763997f':'PAL1', '833c178b':'PAL1', 'ecd3b071':'PAL1',
  '42d0a8a6':'PAL2', 'b69d21f4':'PAL2', 'd21a9af5':'PAL2', 'cecb351c':'PAL2', '6fc2aca5':'PAL2',
  '59debecc':'PAL2',
  'de364db1':'PAL3', '665a7dc9':'PAL3', 'ca0d1b18':'PAL3',
  'e2ea9129':'PAL4', '606f220f':'PAL4', 'e937b70a':'PAL4', 'bc167b4e':'PAL4',
  'ffd6e4b6':'PAL5', '88ee2460':'PAL5', '41fff207':'PAL5', '92841527':'PAL5',
  '41092106':'PAL6', '1bec81c1':'PAL6', 'c7ae2c6f':'PAL6', '3b3865b9':'PAL6',
  '904428d0':'PAL7', '57ef399a':'PAL7', '148c0ccc':'PAL7', '6b46fdc5':'PAL7',
  '2fb864b1':'PAL8', 'fd266985':'PAL8',
  '4fbcd76c':'PAL9', '76ba6e84':'PAL9', 'b891ed3a':'PAL9',

  // --- User Interface ------------------------------------------------------------
  '12ccca64':'UI1', '4946eb1d':'UI1', 'cad929f6':'UI1', '0ee9a229':'UI1', '87d47a48':'UI1',
  'b3e1439e':'UI1', '41dfd544':'UI1', '79ff9548':'UI1', '395dba12':'UI1',
  'ad792fad':'UI2', 'f1ec56a9':'UI2', 'a12c6427':'UI2', '62997bc6':'UI2', '4921d40e':'UI2',
  '36635bb3':'UI2', '2c3c1e0e':'UI2',
  '74844849':'UI3', '1bbe9068':'UI3', '2208cee0':'UI3', 'afc65e2d':'UI3',
  '155310f6':'UI4', '4772275c':'UI4', '38dd7228':'UI4',

  // --- Testing, Debugging, and Deployment -------------------------------------------
  '4e8d3811':'TDD1', '43843332':'TDD1', '3a964535':'TDD1', '148a1fd7':'TDD1', '42a49831':'TDD1',
  'c4d1721c':'TDD1',
  '29d2e046':'TDD2', 'f7bee4fd':'TDD2', 'f1efcd53':'TDD2',
  'a1713d28':'TDD3', '99c428c8':'TDD3', 'f9d0e047':'TDD3',
  '44956afc':'TDD4', '5862e87e':'TDD4', '65d934ba':'TDD4', '4d5e2653':'TDD4',
  // Second import, December 2026 (41 items)
  dcbd778c: 'TDD3', d8a8b689: 'PAL5', '300d1b9f': 'UI2', '9a6b7e9a': 'TDD1', '07a3aecb': 'DF3',
  '6827061f': 'DF1', '5ddf87fd': 'PAL2', '39cc5fc1': 'DF3', '21b5b643': 'TDD4', '2c69a44f': 'UI2',
  '80b4cfc2': 'PAL4', ab5949bd: 'UI4', b6797896: 'PAL2', cbc2ecc9: 'UI4', f8453907: 'TDD1',
  e766a8f5: 'TDD1', c8f73e69: 'PAL6', cd4e64b2: 'TDD2', '06f06f71': 'UI3', a21e59c1: 'DF3',
  f00ee49a: 'TDD4', e0224497: 'TDD1', fc972d98: 'DF2', '590bdf01': 'UI2', '35e62ab9': 'UI3',
  '09527fbb': 'TDD1', '30599557': 'PAL1', '31a8a8aa': 'UI3', '3a9a4b71': 'UI1', '0b513b62': 'UI3',
  '671abc13': 'PAL5', b99ed6a9: 'TDD4', '98bb8606': 'UI2', '7db38a27': 'TDD1', '54bb522c': 'TDD3',
  c8472253: 'UI2', '9c709f4c': 'TDD2', '2e994c2c': 'PAL1', '542fa57f': 'PAL3', cd761062: 'PAL4',
  ed2ceb80: 'PAL4',
  // Copied from the Platform Developer II deck to cover two outline gaps
  '9d81f45b': 'PAL4', '3598b33b': 'UI3',
  // From a practice-question sample the owner supplied, to cover outline gaps
  '1d7084ca': 'DF4', '9d163924': 'TDD2', '48e01a8e': 'UI1', '98fa4474': 'TDD1',
'5306e02d': 'UI1',
  'a619adef': 'PAL6',
  'e24b5d0f': 'UI2',
  'a438c52d': 'TDD3',
  '06c5ee15': 'TDD3',
  'c3c2dc9b': 'UI4',
  '7809127b': 'DF2',
  'ee52d5aa': 'UI4',
  '046890f1': 'DF1',
  '47f753e7': 'PAL6',
  '2b268178': 'DF3',
  'e9698368': 'UI2',
  'ccbff4b2': 'DF4',
  '1a6e0286': 'TDD1',
  '283f79af': 'UI2',
  '9e561dc8': 'PAL1',
  'e87dc9cb': 'DF4',
  'e59668e0': 'UI2',
  'f5437620': 'UI2',
  '7f691b40': 'DF3',
  'ac63b12f': 'PAL8',
  'b9ecdafc': 'UI1',
  '59415a28': 'DF1',
  '287f631b': 'DF4',
  '6b07422d': 'PAL9',
  '49298c3a': 'UI3',
  '4f1a4d5c': 'TDD4',
  '3027633d': 'DF3',
  '808e64e3': 'UI4',
  'ca4a0ea4': 'PAL7',
  'b3c77438': 'PAL6',
};

export const CALLS = Object.fromEntries(
  Object.entries(SUB).map(([id, s]) => [id, s.replace(/\d+$/, '')]),
);

export const EXAM = { DF: 27, PAL: 28, UI: 25, TDD: 20 };

export const NAMES = {
  DF: 'Developer Fundamentals',
  PAL: 'Process Automation and Logic',
  UI: 'User Interface',
  TDD: 'Testing, Debugging, and Deployment',
};

export const SUB_NAMES = {
  DF1: 'multi-tenant, MVC, Lightning Component Framework',
  DF2: 'declarative vs programmatic, limits, formulas, roll-ups',
  DF3: 'data model, relationships, external IDs',
  DF4: 'Agentforce for Developers',
  PAL1: 'declarative automation capabilities',
  PAL2: 'variables, constants, modifiers, interfaces',
  PAL3: 'control flow',
  PAL4: 'SOSL, SOQL, DML',
  PAL5: 'class and trigger best practices',
  PAL6: 'governor limits in a transaction',
  PAL7: 'save order, recursion, cascading',
  PAL8: 'exception handling',
  PAL9: 'declarative and Apex together',
  UI1: 'UI and data-access security',
  UI2: 'display custom UI (LC, Flow, VF)',
  UI3: 'LWC framework, benefits, events',
  UI4: 'Apex for LC, Flow and Agentforce',
  TDD1: 'tests and test data (incl. flows)',
  TDD2: 'DX, CLI, Developer Console',
  TDD3: 'debugging and monitoring',
  TDD4: 'environments and deployment',
};

// Sub-objectives, or named parts of one, that NO deck item exercises.
export const UNCOVERED = [
  'UI4  Apex as an Agentforce action (@InvocableMethod / @InvocableVariable descriptions): 0 items (one item on the primitive-type limit for custom actions)',
  'TDD1 flow tests: Test Mode, assertions, isolated test data: 0 items (one item on flow COVERAGE only)',
  'TDD1 Assert class: only as a distractor (one item keys HttpCalloutMock)',
  'TDD3 monitoring failed and paused flow interviews, flow error emails: 0 items',
  'TDD2 Salesforce CLI commands (sf org create scratch, sf project deploy start): 0 items',
  'UI3 LWC decorators @api and @track by name: 0 items (one item each on @wire syntax and connectedCallback)',
];

import { isMain, runReport } from './lib/report.mjs';

if (isMain(import.meta.url)) {
  runReport({
    deckFile: 'salesforce_platform_developer_1.json',
    CALLS, EXAM, NAMES,
    pad: 38,
    examLabel: '60 scored questions',
    footer: (() => {
      const c = {};
      for (const s of Object.values(SUB)) c[s] = (c[s] || 0) + 1;
      return [
        '',
        ...Object.keys(SUB_NAMES).map((k) => `  ${k.padEnd(5)} ${SUB_NAMES[k].padEnd(52)} ${String(c[k] || 0).padStart(3)}`),
        '',
        `${UNCOVERED.length} uncovered topics:`,
        ...UNCOVERED.map((u) => '  ' + u),
      ];
    })(),
  });
}
