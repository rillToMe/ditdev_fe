import { postMessage } from '../../../src/lib/post-message'

export function POST(request: Request) {
  return postMessage(request, 'contact')
}
