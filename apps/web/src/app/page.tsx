export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-6 py-12 sm:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#36C69A] uppercase">
            VittaMarq
          </p>
          <p className="mt-1 text-sm text-[#F4F7F5]/70">Multi-tenant Business Operating Platform</p>
        </div>

        <span
          className="inline-flex items-center gap-2 rounded-full border border-[#E9B44C]/40 bg-[#E9B44C]/10 px-3 py-1 text-xs font-medium text-[#E9B44C]"
          role="status"
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#E9B44C]" />
          Sprint 01 — Fundação (MVP em construção)
        </span>
      </header>

      <section aria-labelledby="hero-heading" className="my-12 space-y-8">
        <div className="max-w-3xl space-y-4">
          <h1
            id="hero-heading"
            className="text-3xl font-semibold tracking-tight text-[#F4F7F5] sm:text-5xl"
          >
            Uma plataforma. Múltiplas empresas. Cada negócio com sua própria identidade.
          </h1>
          <p className="text-base leading-relaxed text-[#F4F7F5]/80 sm:text-lg">
            SaaS B2B modular em desenvolvimento para pequenas empresas de serviços e comércio,
            projetado para centralizar CRM e gestão financeira gerencial em workspaces isolados por
            organização.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <article className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-sm font-semibold text-[#F4F7F5]">Multi-tenancy e RBAC</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F4F7F5]/70">
              Isolamento por organização com verificação de vínculo, papéis e Row-Level Security no
              PostgreSQL.
            </p>
            <p className="mt-3 text-xs font-medium text-[#36C69A]">Planejado no MVP</p>
          </article>

          <article className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-sm font-semibold text-[#F4F7F5]">CRM e Pipeline</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F4F7F5]/70">
              Cadastro de clientes, acompanhamento de oportunidades e histórico comercial por
              workspace.
            </p>
            <p className="mt-3 text-xs font-medium text-[#36C69A]">Planejado no MVP</p>
          </article>

          <article className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-sm font-semibold text-[#F4F7F5]">Financeiro Gerencial</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F4F7F5]/70">
              Controle de receitas e despesas em centavos inteiros, liquidações, estornos e fluxo de
              caixa.
            </p>
            <p className="mt-3 text-xs font-medium text-[#36C69A]">Planejado no MVP</p>
          </article>
        </div>
      </section>

      <footer className="border-t border-white/10 pt-6 text-xs text-[#F4F7F5]/60">
        <p>
          VittaMarq — Aplicação web inicializada (Etapa 1.3). Módulos de autenticação, API, banco de
          dados e processamento assíncrono ainda não implementados.
        </p>
      </footer>
    </main>
  );
}
