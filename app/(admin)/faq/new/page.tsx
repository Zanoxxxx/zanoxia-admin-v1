import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { ArticleEditor } from '@/components/faq/ArticleEditor'
import { Card } from '@/components/ui/Card'
import { mockFaqCategories } from '@/lib/mock-data'

export default function NewFaqArticlePage() {
  return (
    <div>
      <PageHeader
        title="Nouvel article"
        description="Créer un nouvel article dans la base de connaissances"
        actions={
          <Link href="/faq">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Retour
            </Button>
          </Link>
        }
      />

      <div className="max-w-3xl">
        <Card>
          <ArticleEditor categories={mockFaqCategories} />
        </Card>
      </div>
    </div>
  )
}
