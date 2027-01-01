import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from './supabase.js'

// Live visitor count through Supabase Realtime Presence: a websocket channel, no table reads or writes.
// One shared channel per tab: RootLayout joins it (so every public page counts), Home only reads the number.
let count = null // null until the first sync, so SSR and the first paint show a placeholder
let channel = null
let users = 0
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

function join() {
  if (channel) return
  channel = supabase.channel('site-visitors', { config: { presence: { key: crypto.randomUUID() } } })
  channel
    .on('presence', { event: 'sync' }, () => {
      count = Object.keys(channel.presenceState()).length
      emit()
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') channel.track({ at: Date.now() })
    })
}

function leave() {
  if (!channel) return
  supabase.removeChannel(channel)
  channel = null
  count = null
  emit()
}

// Call once in the layout of the pages that should count as a visit.
export function useJoinPresence(active = true) {
  useEffect(() => {
    if (!active) return
    users += 1
    join()
    return () => {
      users -= 1
      if (users === 0) leave()
    }
  }, [active])
}

export function useOnlineCount() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l) },
    () => count,
    () => null,
  )
}
