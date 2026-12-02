import { story } from '../src/content/story';
import { story as storyZh } from '../src/content/story.zh';
import { createRun, step } from '../src/engine/step';
import type { Action, Clause, GameState, Part, RunMemory, Story, StoryDocument } from '../src/engine/types';
import type { Lang } from '../src/lang';

/** Both languages, for `describe.each`: the same checks must hold for each story. */
export const stories: readonly (readonly [lang: Lang, source: Story])[] = [
  ['en', story],
  ['zh', storyZh],
];

export function play(actions: readonly Action[], memory?: RunMemory, source: Story = story): GameState {
  let state = createRun(memory);
  for (const action of actions) state = step(source, state, action).state;
  return state;
}

export function allClauses(source: Story = story): Clause[] {
  return source.promises.flatMap((p) => p.clauses);
}

export function partsOf(doc: StoryDocument): Part[] {
  return doc.body.flatMap((block) => (block.kind === 'table' ? block.rows.flat() : block.parts));
}

export function textOf(doc: StoryDocument): string {
  const head = doc.body.flatMap((block) => (block.kind === 'table' ? block.head : []));
  return [doc.title, doc.from, doc.meta, ...head, ...partsOf(doc).map((p) => (typeof p === 'string' ? p : p.text))].join(
    ' ',
  );
}

/** Open (unlocking first when needed), clip and pin the first proof of each clause, in order. */
export function investigate(clauseIds: readonly string[], source: Story = story): Action[] {
  const actions: Action[] = [];
  const opened = new Set<string>();
  for (const clauseId of clauseIds) {
    const proof = allClauses(source).find((c) => c.id === clauseId)?.proofs[0];
    const evidence = source.evidence.find((e) => e.id === proof?.evidence);
    const doc = source.documents.find((d) => d.id === evidence?.docId);
    if (!proof || !evidence || !doc) throw new Error(`No reachable proof for ${clauseId}`);
    if (!opened.has(doc.id)) {
      if (doc.locked) actions.push({ type: 'unlock', docId: doc.id, password: source.password });
      actions.push({ type: 'open', docId: doc.id });
      opened.add(doc.id);
    }
    actions.push({ type: 'clip', evidenceId: evidence.id }, { type: 'pin', clauseId, evidenceId: evidence.id });
  }
  return actions;
}

/** Answer each meeting line with the first owned counter when `answer(i)` is true, else stay silent. */
export function meeting(
  owned: ReadonlySet<string>,
  answer: (lineIndex: number) => boolean = () => true,
  source: Story = story,
): Action[] {
  return source.meeting.map((line, i): Action => {
    const counter = line.counters.find((id) => owned.has(id));
    return counter && answer(i) ? { type: 'present', clauseId: counter } : { type: 'silent' };
  });
}
