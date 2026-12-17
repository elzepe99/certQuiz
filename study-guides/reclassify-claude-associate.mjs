// Classification of the claude_associate_foundations deck against the OFFICIAL exam
// blueprint, down to its 21 objectives, assigned by reading each stem and keyed option.
//
// Outline: "Claude Certified Associate - Foundations Exam Guide", v1.1, effective
// 7 December 2026, code CCAO-F. 70 items (60 scored), 120 minutes, 720 of 1,000, US$99.
// v1.0 (July 2026) had SEVEN domains; third-party sites still link it.
// Finding the PDF: see the Anthropic paragraph in .claude/skills/deck-study-guide/SKILL.md.
//
// Boundary rules, so the next import is classified the same way:
//   - "Which step comes first / which order" for ONE deliverable is 1.2; for a recurring
//     workflow it is 4.3; for a Project it is 5.1, and for its instructions 5.3.
//   - Choosing who does a step (Claude or a person) is 4.2. If the stem asks whether the
//     use case is allowed or appropriate at all, it is 6.1.
//   - Bias in an output is 2.2; an ethics review process is 6.3.
//   - Deleting a stored memory is 3.3; whether incognito satisfies a policy is 6.2.
//   - A prompt that underperformed and needs a revision is 1.3, even if the fix is a format.

export const SUB = {
  'ce16aab0': '4.1', // operations lead sorting Claude-driven research tasks by which deliver the most value. Whic
  'f9fcbbd1': '6.2', // HR specialist reviewing data items proposed for inclusion in a Claude prompt. Which two da
  '284b6d77': '2.4', // An analyst has been asked to compute summary statistics from an uploaded sales data file a
  '28fe1f0b': '1.1', // A business analyst has been asked to use Claude to extract requirements from a recorded st
  '95c8d636': '4.2', // A project manager is evaluating a proposal to use Claude to autonomously approve refunds a
  '222d047b': '1.1', // business analyst reviewing prompt drafts written by teammates. Which two elements belong i
  '4bd02c9a': '4.2', // project manager weighing workflow steps by how much leverage Claude integration provides. 
  'af713b92': '6.2', // A customer-success associate is drafting a prompt that asks Claude to summarize a customer
  'f96d9c90': '1.2', // You are using Claude to redesign an employee onboarding workflow and must complete the hig
  'f8e5bb32': '1.3', // When refining a Claude output that does not meet expectations, which iterative refinement 
  '32dba1c1': '1.2', // A senior project coordinator has been asked to use Claude to produce an end-of-year report
  '62af8038': '5.3', // marketing manager deciding what to include in custom instructions for a writing-focused Pr
  'd2317d19': '2.1', // business analyst evaluating a Claude-generated business case against the agreed acceptance
  '62b3ab77': '2.2', // You are evaluating a Claude output that appears to contain hallucinated content. Which res
  '331f48c3': '6.1', // bank manager presented with a request to use Claude as the sole decision-maker on customer
  '1750195d': '4.3', // You are running a weekly feedback-and-adjustment cycle. Which is the correct order of cycl
  'ed05af4a': '6.1', // A Claude associate is evaluating whether to enable a Skill that was provided by an unfamil
  '365aa496': '4.4', // While preparing stakeholder communication about a proposed Claude use case, a senior manag
  'a23177db': '3.3', // project manager working through a long planning conversation with Claude and must keep the
  '4e034263': '1.2', // You are decomposing a "build a customer journey map" request. Which is the correct order o
  '37236f91': '1.3', // Claude associate troubleshooting a Claude response that introduces facts not present in th
  'bcb745c0': '5.3', // A marketing associate is drafting Project custom instructions for a brand-voice writing wo
  '918210a5': '6.3', // Preparing an AI-assisted work product for external delivery, a senior manager is applying 
  '6ef3bf57': '2.4', // A knowledge worker has asked Claude to produce a one-page operating procedure. The team wi
  '4e349e84': '1.3', // A knowledge worker is iterating a prompt that has produced a partly acceptable response. W
  '1fdc2048': '2.3', // customer-success manager considering whether to escalate a Claude-generated response. Whic
  '197b2968': '4.2', // operations lead integrating Claude into a multi-person team workflow. Which integration st
  '239af54f': '4.3', // You are optimizing a recurring Claude workflow and must complete the diagnostic steps befo
  '58777307': '4.1', // An account manager has used Claude to extract requirements from stakeholder notes. Three r
  '8e9a4c95': '4.2', // A workflow analyst is designing a hand-off between Claude and a human reviewer in an exist
  '8c4b6b8c': '1.3', // knowledge worker summarizing common prompt failure patterns for the team. Which pattern mo
  'f8a234b9': '5.3', // A learning specialist is configuring a Project for course-design work. Their organization 
  '4d27d12f': '2.4', // A project manager is transforming a Claude-generated draft into a polished board memo. The
  'c23d5a51': '2.2', // A Claude associate is reviewing a Claude-drafted set of customer-segment descriptions for 
  '0e561e85': '1.2', // procurement associate decomposing a vendor-evaluation task. Which dependency ordering refl
  '08b2317e': '5.3', // You are writing system-level instructions for a Project that supports recurring writing ta
  'c10119ae': '3.2', // A knowledge worker is explaining the cost, speed, and quality trade-offs across Claude mod
  'd48df38e': '4.4', // A senior sales manager is presenting Claude's role in a project to a non-technical executi
  '368e0c3b': '3.1', // product manager asking Claude to produce an interactive prototype of a small landing-page 
  '1ea7db4d': '4.3', // An operations assistant is redesigning a recurring data-processing workflow step to use Co
  'e544654d': '6.3', // A Claude associate is applying the AI Fluency Framework Diligence competency to ongoing Cl
  '9ca99ee7': '1.2', // marketing manager using Claude to ideate concepts for a campaign and must complete the fra
  '7d73aab7': '4.2', // project manager reviewing Claude usage approaches that teammates have proposed for a proje
  '54fac05b': '4.1', // A project manager is defining how Claude can support requirements analysis for an upcoming
  'da26a423': '2.1', // A strategy manager is reviewing a Claude-generated recommendation to consolidate the compa
  '7bbb8074': '3.2', // operations manager preparing a quick reference card for a team. Which description correctl
  'fa3575b2': '1.2', // You received a vague request to "look at our pricing." After discovery, the goal is confir
  '5ae57d7d': '4.3', // A knowledge worker is explaining how to use feedback to improve Claude-supported work over
  '57222628': '3.3', // Your conversation context has grown long, and the model is producing inconsistent outputs.
  'e08468ec': '4.3', // You are working as a process consultant integrating a pre-built Skill into a recurring tea
  '44a69732': '1.3', // The first output from Claude is partially useful but has tone and detail issues. Which two
  'edaf9dd9': '2.1', // A customer-success team member is reviewing a Claude-generated customer health-check repor
  '48213d0a': '4.2', // operations lead mapping production tasks to Claude model strengths to set realistic expect
  '0d9c046f': '1.3', // You have iterated a Claude prompt eight times, and the output quality has plateaued for th
  'f400f124': '6.2', // Before uploading a customer file for a Code Execution analysis, a customer-success associa
  'f3246a05': '3.2', // operations assistant selecting a model for a recurring meeting-summary task that does not 
  'ab21d62c': '2.2', // You are reviewing a Claude-generated report whose tone is confident throughout. Which ques
  '4196117e': '6.1', // A Claude associate is evaluating a proposed use case in which Claude would issue final hir
  '308a8288': '5.1', // You are configuring a new Claude Project for a specific recurring workload. Which Project 
  'e52de5e2': '4.4', // communications specialist preparing to describe Claude's role in a workflow to multiple st
  '299d414d': '4.3', // A Claude associate is identifying the bottleneck in a content workflow that takes too long
  '3ffc61d7': '6.2', // knowledge worker preparing inputs for a Claude prompt. Which data type most clearly requir
  '43edf5fe': '3.3', // knowledge worker transitioning from a long, drifting conversation into a fresh, focused se
  '19fd5644': '6.3', // Claude associate running an ethics review on a Claude-assisted deliverable before publicat
  '323a367a': '2.1', // You are sorting Claude output structural defects by which most undermines clarity. Which s
  'b88fd6a5': '4.4', // An associate is responding to an executive who claims that Claude will eliminate the need 
  '6263f4bc': '6.3', // compliance specialist applying the organization's policy to a proposed Claude use case. Wh
  '57b84423': '5.1', // An HR business partner is configuring two separate Projects for two distinct client engage
  '1a7aec5c': '3.1', // An HR business partner is building a long-running workspace where a team handbook, a level
  'bbcb93d5': '2.1', // operations lead at Horizon Crest Hospitality. You oversee guest-feedback analysis, front-d
  '4fe4f91b': '1.3', // You are reviewing claims about prompt iteration that colleagues have made during recent tr
  '64ec1cde': '1.3', // operations lead at Horizon Crest Hospitality. You oversee guest-feedback analysis, front-d
  '50b8edae': '1.1', // A knowledge worker is applying the AI Fluency Framework Description competency while revis
  'e84d5ee0': '3.3', // management consultant at Meridian Advisory Group. You run three client engagements at once
  '994e8b14': '5.1', // customer programs manager at HelioGrid Energy. You run energy-efficiency programs for busi
  '50b30127': '2.1', // A procurement manager is evaluating a Claude-generated vendor proposal summary against the
  '5ef60c07': '4.4', // project manager reviewing stakeholder messages that teammates have drafted about Claude's 
  '4a28a830': '3.2', // analyst working on a one-off complex problem that genuinely requires multi-step reasoning 
  'bfe90f7d': '4.1', // marketing manager using Claude to research a new market segment. Which research step shoul
  '98b04ef7': '6.2', // An HR associate is preparing to use Claude on a sensitive personnel matter. The organizati
  '2b529a95': '6.1', // human resources (HR) business partner at Ironhaven Manufacturing. You support plant manage
  '1d5d0fc0': '1.2', // product designer using Claude in a solution-design exercise. Which solution-design step sh
  'f21ed4cb': '3.3', // knowledge manager structuring source material in the context window for a long Claude eval
  'c4402c55': '1.2', // A product manager is using Claude to ideate options for a new self-service portal. The tea
  '7825e9b3': '6.1', // operations lead sorting proposed Claude use cases according to whether they are acceptable
  '1c86a299': '3.1', // A finance manager must select a Claude feature for a task that requires deterministic calc
  'fb51453c': '2.4', // operations assistant asking Claude to summarize 200 weekly metric records across multiple 
  '00320c0b': '1.2', // You are evaluating whether a "redesign new-hire onboarding" request should be decomposed b
  'da2e2d75': '5.2', // You are reviewing Connector setups that colleagues have proposed for various tasks. Which 
};

const CODE = { 1: 'PROMPT', 2: 'EVAL', 3: 'SELECT', 4: 'FLOW', 5: 'CONFIG', 6: 'GOV' };
export const CALLS = Object.fromEntries(Object.entries(SUB).map(([id, s]) => [id, CODE[s[0]]]));
export const EXAM = { PROMPT: 15, EVAL: 20, SELECT: 15, FLOW: 18, CONFIG: 15, GOV: 17 };
export const NAMES = {
  PROMPT: 'Task Definition and Prompting',
  EVAL: 'Output Evaluation and Quality Control',
  SELECT: 'Capability, Model, and Context Selection',
  FLOW: 'Workflow Design and Integration',
  CONFIG: 'Configuration and Knowledge Management',
  GOV: 'Responsible Use, Data Protection, and Governance'
};

export const OBJECTIVES = {
  '1.1': 'Prompt Construction', '1.2': 'Task Decomposition and Sequencing', '1.3': 'Prompt Diagnosis and Iteration',
  '2.1': 'Output Evaluation and Fitness for Purpose', '2.2': 'Hallucination Detection and Verification',
  '2.3': 'Review Depth and Escalation', '2.4': 'Output Adaptation and Format Selection',
  '3.1': 'Capability Selection', '3.2': 'Model and Effort Selection', '3.3': 'Context and Memory Management',
  '4.1': 'End-to-End Deliverable Workflows', '4.2': 'Delegation and Workflow Redesign',
  '4.3': 'Repeatable Workflow Design', '4.4': 'Capability Communication',
  '5.1': 'Project Configuration', '5.2': 'Connector and Knowledge Management',
  '5.3': 'Persistent-Instruction Design', '5.4': 'Configuration Lifecycle and Degradation',
  '6.1': 'Use-Case Appropriateness', '6.2': 'Data Protection in Practice', '6.3': 'Policy, Ethics, and Diligence',
};

// Skills the outline names that no keyed answer tests.
export const UNCOVERED = [
  '2.2 Fabricated citations and quotes in a finished output',
  '2.4 Documents produced by a Skill as an output format',
  '3.1 Research as the right capability (it appears only as a wrong option)',
  '3.2 Effort level',
  '3.2 The faster, lower-cost model as the right answer',
  '4.2 Reversibility and empathy as delegation criteria',
  '4.3 Handing a workflow to a colleague who then owns it',
  '5.2 Upload versus connector',
  '5.2 Keeping connected knowledge current',
  '5.4 Diagnosing a configuration whose quality has slipped (whole objective)',
  '6.2 Identifying detail hidden in free-text fields',
  '6.3 Policy gap versus training gap',
];

import { isMain, loadDeck, runReport } from './lib/report.mjs';

if (isMain(import.meta.url)) {
  const deckFile = 'claude_associate_foundations.json';
  const n = {};
  for (const q of loadDeck(deckFile)) n[SUB[q.id]] = (n[SUB[q.id]] || 0) + 1;
  runReport({
    deckFile, CALLS, EXAM, NAMES, pad: 50, examLabel: '60 scored items',
    footer: ['', ...Object.entries(OBJECTIVES).map(([k, v]) => `  ${k} ${v.padEnd(44)} ${n[k] || 0}`),
      `\n${UNCOVERED.length} named skills with no keyed deck item.`],
  });
}
