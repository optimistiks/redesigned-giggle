import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import { FastResponse } from 'srvx'

if (process.env.NODE_ENV === 'production') {
  globalThis.Response = FastResponse
}

export default createServerEntry({
  fetch(request) {
    return handler.fetch(request)
  },
})
