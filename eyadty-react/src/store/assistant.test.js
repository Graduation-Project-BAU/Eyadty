import { test } from 'node:test'
import assert from 'node:assert/strict'
import store from './store.js'
import { sessionEstablished, sessionCleared } from './authSlice.js'
import { assistantApi } from './api/assistantApi.js'

test('assistant questions and shared FAQs are anonymous and never carry account identifiers', async () => {
  const original = globalThis.fetch
  const calls = []
  store.dispatch(
    sessionEstablished({
      token: 'private-test-token',
      role: 'Patient',
      sessionId: 'assistant-test',
      expiresAt: Date.now() + 60000,
    }),
  )
  globalThis.fetch = async (request) => {
    assert.equal(request.headers.has('Authorization'), false)
    const url = new URL(request.url)
    calls.push(url.pathname)
    if (request.method === 'POST')
      assert.deepEqual(await request.json(), {
        message: 'كيف احجز؟',
        language: 'ar',
      })
    else assert.equal(url.searchParams.get('language'), 'en')
    return new Response(
      JSON.stringify(
        request.method === 'POST'
          ? { intent: 'booking', text: 'Guide', actions: [] }
          : [],
      ),
      { headers: { 'Content-Type': 'application/json' } },
    )
  }
  try {
    await store
      .dispatch(
        assistantApi.endpoints.askAssistant.initiate({
          message: 'كيف احجز؟',
          language: 'ar',
        }),
      )
      .unwrap()
    await store
      .dispatch(
        assistantApi.endpoints.getAssistantFaq.initiate('en', {
          subscribe: false,
        }),
      )
      .unwrap()
    assert.deepEqual(calls, ['/api/assistant/message', '/api/assistant/faq'])
    globalThis.fetch = async () =>
      new Response('{}', {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    await assert.rejects(
      store
        .dispatch(
          assistantApi.endpoints.askAssistant.initiate({
            message: 'hours',
            language: 'en',
          }),
        )
        .unwrap(),
    )
    assert.equal(store.getState().auth.sessionId, 'assistant-test')
  } finally {
    globalThis.fetch = original
    store.dispatch(sessionCleared())
    store.dispatch(assistantApi.util.resetApiState())
  }
})
