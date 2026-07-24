import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { LinkButton } from "@/components/ui/Button";

const features = [
  {
    title: "見積書・請求書をすぐに作成",
    description:
      "クライアントと明細を選ぶだけ。消費税や合計金額は自動計算され、そのままPDFで出力できます。",
  },
  {
    title: "クライアント情報を一元管理",
    description: "取引先の連絡先や住所、これまでの取引件数をまとめて管理し、書類作成をスムーズに。",
  },
  {
    title: "入出金をひと目で把握",
    description: "入金済み・請求中・下書きの金額をダッシュボードで可視化し、資金繰りの見通しを立てやすく。",
  },
  {
    title: "日本語対応のPDF出力",
    description: "振込先情報を含む、そのまま送付できるプロフェッショナルな見積書・請求書PDFを生成します。",
  },
];

const steps = [
  { number: "01", title: "クライアントを登録", description: "取引先の名前と連絡先を入力するだけ。" },
  { number: "02", title: "明細を入力", description: "品目・数量・単価を入れると自動で金額を計算。" },
  { number: "03", title: "PDFを送付", description: "ワンクリックでPDFを発行し、そのまま送付できます。" },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-sm font-bold text-white">
              IV
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">INVOA</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              ログイン
            </Link>
            <LinkButton href="/register" size="sm">
              無料で始める
            </LinkButton>
          </nav>
        </div>
      </header>

      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 pb-20 pt-20 text-center md:pt-28">
        <Reveal>
          <span className="mb-5 inline-block rounded-full bg-slate-100 px-4 py-1.5 text-xs font-medium text-slate-600">
            フリーランス・小規模事業者のための請求管理
          </span>
        </Reveal>
        <Reveal>
          <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">
            見積書と請求書を、
            <br />
            もっとシンプルに。
          </h1>
        </Reveal>
        <Reveal>
          <p className="mt-6 max-w-xl text-base text-slate-500 md:text-lg">
            クライアント管理から見積書・請求書の作成、PDF出力、入出金の可視化まで。
            INVOAひとつで、面倒な事務作業をまとめて片付けられます。
          </p>
        </Reveal>
        <Reveal>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/register" size="md" className="px-6">
              無料でアカウントを作成
            </LinkButton>
            <LinkButton href="/login" variant="secondary" size="md" className="px-6">
              ログインして使ってみる
            </LinkButton>
          </div>
        </Reveal>

        <Reveal className="mt-16 w-full">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            </div>
            <div className="grid grid-cols-1 gap-4 p-6 text-left md:grid-cols-3 md:p-8">
              {[
                { label: "入金済み", value: "¥1,240,000" },
                { label: "請求中", value: "¥560,000" },
                { label: "下書き", value: "3件" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-white/5 p-5">
                  <p className="text-xs text-slate-400">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-t border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              請求管理に必要な機能を、ひとつに
            </h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {features.map((feature) => (
              <Reveal key={feature.title}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-base font-bold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{feature.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-4xl px-6">
          <Reveal>
            <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              3ステップで書類作成が完了
            </h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <Reveal key={step.number}>
                <div className="text-center">
                  <span className="text-3xl font-black text-slate-200">{step.number}</span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-900 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              今すぐINVOAを使ってみる
            </h2>
          </Reveal>
          <Reveal>
            <p className="mt-4 text-sm text-slate-300">
              登録は1分で完了します。クレジットカードの登録は不要です。
            </p>
          </Reveal>
          <Reveal>
            <LinkButton href="/register" size="md" className="mt-8 bg-white px-6 text-slate-900 hover:bg-slate-100">
              無料でアカウントを作成
            </LinkButton>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs text-slate-400 md:flex-row">
          <span>&copy; {new Date().getFullYear()} INVOA. Portfolio project.</span>
          <span>Laravel API + Next.js frontend</span>
        </div>
      </footer>
    </div>
  );
}
