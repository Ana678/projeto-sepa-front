import { Link } from '@tanstack/react-router'
import { Icon } from '@/components/ui/icons'
import { PageHeader } from '@/components/ui/PageHeader'

interface Props {
  title: string
  description: string
}

export function ComingSoonPage({ title, description }: Props) {
  return (
    <>
      <PageHeader title={title} subtitle={description} />
      <section className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
        <span className="flex size-14 items-center justify-center rounded-full bg-sepa-50 text-sepa-600 dark:bg-sepa-900/60 dark:text-sepa-200">
          <Icon name="construction" size={30} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-50">Em desenvolvimento</h2>
        <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Esta tela ainda está sendo construída e vai aparecer aqui nas próximas entregas.
        </p>
        <Link to="/" className="mt-6 text-sm font-medium text-sepa-700 hover:underline dark:text-sepa-200">
          Voltar ao início
        </Link>
      </section>
    </>
  )
}
