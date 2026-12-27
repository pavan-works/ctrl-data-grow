import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractDomain,
  extractGroundingFromInteraction,
  formatResearchForSessionNotes,
  isSafeHttpUrl,
  splitAnswerParagraphs,
} from './research.ts';

test('isSafeHttpUrl allows http/https and rejects javascript or data schemes', () => {
  assert.equal(isSafeHttpUrl('https://example.com/report'), true);
  assert.equal(isSafeHttpUrl('http://campus.edu.in/guide'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,hi'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('extractDomain strips leading www cleanly', () => {
  assert.equal(extractDomain('https://www.ieee.org/events'), 'ieee.org');
  assert.equal(extractDomain('https://engineering.fb.com/post'), 'engineering.fb.com');
  assert.equal(extractDomain('invalid'), '');
});

test('extractGroundingFromInteraction collects deduplicated sources and search queries', () => {
  const sample = {
    output_text: 'Agentic workflows and evaluation harnesses lead 2026 campus workshops.',
    steps: [
      {
        type: 'google_search_call',
        arguments: { queries: ['agentic AI engineering skills 2026 India'] },
      },
      {
        type: 'google_search_result',
        result: [
          { title: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/ai-2026' },
          { title: 'Bad Link', url: 'javascript:void(0)' },
        ],
      },
      {
        type: 'model_output',
        content: [
          {
            type: 'text',
            text: 'Fallback body text.',
            annotations: [
              {
                type: 'url_citation',
                title: 'IEEE Spectrum',
                url: 'https://spectrum.ieee.org/ai-2026',
              },
              {
                type: 'url_citation',
                title: 'Google Developers Blog',
                url: 'https://developers.googleblog.com/agents',
              },
            ],
          },
        ],
      },
    ],
  };

  const out = extractGroundingFromInteraction(sample);
  assert.equal(out.answer, 'Agentic workflows and evaluation harnesses lead 2026 campus workshops.');
  assert.deepEqual(out.searchQueries, ['agentic AI engineering skills 2026 India']);
  assert.equal(out.sources.length, 2);
  assert.equal(out.sources[0].domain, 'spectrum.ieee.org');
  assert.equal(out.sources[1].domain, 'developers.googleblog.com');
});

test('splitAnswerParagraphs strips heading hashes and empty gaps', () => {
  const paras = splitAnswerParagraphs('## Key Trends\n\nHands-on labs are growing.\n\n\nEvaluation skills matter.');
  assert.deepEqual(paras, ['Key Trends', 'Hands-on labs are growing.', 'Evaluation skills matter.']);
});

test('formatResearchForSessionNotes creates concise grounded notes with top sources', () => {
  const notes = formatResearchForSessionNotes(
    'RAG eval labs',
    'Focus student labs on retrieval precision, latency budgets, and real observability.',
    [
      { title: 'Docs', url: 'https://example.org/rag', domain: 'example.org' },
    ],
  );
  assert.match(notes, /Research brief \(RAG eval labs\):/);
  assert.match(notes, /example\.org: https:\/\/example\.org\/rag/);
});
