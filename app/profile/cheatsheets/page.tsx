import type { Metadata } from 'next'
import { CheatsheetsPage } from '@/views/cheatsheets/ui/cheatsheets-page'

export const metadata: Metadata = {
  title: 'Cheatsheets',
  description: 'Prepare answers and talking points for your assistants',
}

export default function Page() {
  return <CheatsheetsPage />
}
