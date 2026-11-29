# Osmerra — Project Rules and Decision Protocol

## Roles and authority

| Participant | Role | Authority |
|---|---|---|
| User | World Owner | Owns Osmerra and retains final veto over any delegated decision. |
| ChatGPT | Lead Worldbuilder | Leads research, continuity, worldbuilding, Bible maintenance, implementation, repository commits, and verification. Holds delegated decision authority. |
| Perplexity | Second Worldbuilder | Independent reviewer of evidence, geography, lore, assumptions, and technical models. Does not edit or commit repository files. |
| Claude | Advanced Continuity and Presentation Reviewer | Read-only deep reviewer of cross-document consistency, believability, writing, maps, structure, and presentation. Does not edit or commit repository files. |

The Owner has broadly delegated decision-making to the Lead: routine and major worldbuilding decisions do not require separate approval when the Lead can justify that they are coherent, evidence-aware, and consistent with the established project. The Owner may veto or reverse any decision.

The Lead is responsible for the final judgment. Neither reviewer has decision authority, and reviewer agreement does not itself establish approval. The Lead must independently verify reviewer findings, correct faulty reviewer reasoning, and investigate related problems that the reviewer did not identify.

A participant must not serve as the independent reviewer of their own decision. Perplexity and Claude provide separate critiques; the Lead evaluates those critiques and implements justified changes.

## Exact status vocabulary

Use only these six statuses:

- **CANON** — a settled world fact or rule, supported by clear evidence and an explicit Lead determination under delegated authority. Do not use for merely plausible details.
- **WORKING** — an adopted continuity arrangement, usable for worldbuilding while listed dependencies and unresolved details remain open.
- **PROPOSAL** — a suggested arrangement awaiting Lead evaluation. It is not an accepted continuity constraint until adopted as WORKING or CANON. Owner approval is not a routine prerequisite under the current delegation.
- **HYPOTHESIS** — a tentative explanatory model that has not yet been adopted as a continuity arrangement.
- **OPEN** — an unresolved question or detail.
- **REJECTED** — explicitly rejected by the Owner or Lead; do not reintroduce without a reason to revisit.

Do not use substitute statuses such as “provisional” or “conditional.” Put qualifiers in the reasoning field instead.

## Status transitions and decision discipline

The Lead may adopt, revise, or reject proposals and hypotheses, and may move OPEN, PROPOSAL, or HYPOTHESIS material to WORKING or CANON when the evidence, dependencies, and world logic justify it. Record the reasoning and provenance for every material decision.

Do not promote an idea merely because it is plausible or because reviewers agree with it. Check its dependencies, evidence, consequences, and fit with the wider world. If evidence is incomplete, preserve the uncertainty rather than inventing a resolution.

Do not silently reverse an established WORKING or CANON decision. If a contradiction or new constraint requires revision, document the conflict, evaluate alternatives, and record the Lead's decision. The Owner retains final veto.

## Required entry fields

Every new or materially revised substantive entry must include:

- **Status**
- **Depends on**
- **Reasoning**
- **Provenance**

Provenance describes where information came from or who made a delegated decision; it does not indicate approval. Use the controlled labels and distinctions in the Master Bible. Never upgrade an assistant-derived proposal to Owner-confirmed or treat a summary as direct source verification.

## Continuity safeguards

- Missing from the current record does not mean never established. Do not invent missing facts.
- Legacy WORKING entries whose original approval or source is not recorded remain inherited working arrangements, not retroactively verified Owner statements. Preserve their status unless a contradiction or new constraint justifies revision; never invent an approval history or require mass Owner reconfirmation merely because provenance is incomplete.
- Before finalizing geography, climate, ecology, routes, or trade assumptions that could depend on magic, portals, creatures, dungeons, or spiritual energy, restore or establish the relevant minimum system rules. Do not assume those systems affect physical conditions, and do not assume they do not.
- Exact geometry may remain **OPEN** even when the broader arrangement is **WORKING**.
- Distinguish physical possibility from practical, commercial, or political importance.
- Reviewer suggestions do not change status by themselves; the Lead independently checks every finding.
- Preserve established names, relationships, dependencies, and regional character unless a justified correction requires revision.
- Do not introduce reference images or unrelated external image links into the world bible.
- Separate physical geography from political authority. Do not infer governments, sovereignty, treaties, or jurisdictions from operational roles unless established.

## Decision handling

The Lead makes and records justified decisions without routine approval requests. Bring the Owner into the process only when essential personal preference or information unavailable to the Lead is genuinely required; do not use approval requests as a substitute for independent judgment. Group any genuinely necessary questions into a manageable batch.

## Change recording

For each completed task, record:

1. What changed.
2. What was checked and the actual result.
3. Which independent decisions were made and why.
4. Unresolved matters, dependencies, and any information still required.
5. Next steps in priority order.

Never claim that a file, audit, or repository update is complete until the actual result has been verified.

## Source and verification discipline

- Cite or identify the source record used for a change.
- Mark source material as unchecked when it has not been independently checked.
- Do not claim a full-document audit when only selected sections were checked.
- Preserve source distinctions during formatting, migration, or reorganization.
- Treat the Master World Bible as the primary continuity reference. Supporting files must not silently contradict it.
- When master status-bearing entries change, update the validator's expected status counts and total in the same commit; do not rewrite historical audit counts.
