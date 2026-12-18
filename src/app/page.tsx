"use client";

import { useState, useRef, useCallback } from "react";
import type { SetupWorker } from "msw/browser";

// ============================================================
// Types
// ============================================================
type FetchStatus = "idle" | "loading" | "success" | "error";

interface ScenarioState {
  status: FetchStatus;
  data: Record<string, unknown> | null;
  rawBody: string | null;
  error: string;
  httpStatus: number | null;
}

// ============================================================
// Hook
// ============================================================
function useScenario() {
  const [state, setState] = useState<ScenarioState>({
    status: "idle",
    data: null,
    rawBody: null,
    error: "",
    httpStatus: null,
  });

  const execute = useCallback(async (url: string) => {
    setState({ status: "loading", data: null, rawBody: null, error: "", httpStatus: null });
    try {
      const res = await fetch(url);
      const httpStatus = res.status;
      const rawBody = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawBody);
      } catch {
        console.warn("[api-mock-demo] JSON.parse failed. Raw body:", rawBody);
      }
      if (res.ok) {
        setState({ status: "success", data, rawBody, error: "", httpStatus });
      } else {
        setState({ status: "error", data, rawBody, error: `HTTP ${res.status}: ${res.statusText}`, httpStatus });
      }
    } catch (e) {
      setState({
        status: "error",
        data: null,
        rawBody: null,
        error: e instanceof Error ? e.message : "Network error",
        httpStatus: null,
      });
    }
  }, []);

  return { ...state, execute };
}

// ============================================================
// Sub-components
// ============================================================
function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const cls = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-12 w-12" : "h-6 w-6";
  return (
    <svg className={`animate-spin ${cls}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="bg-gray-900 text-green-400 rounded-xl p-4 text-xs overflow-auto font-mono leading-relaxed">
      <code>{code}</code>
    </pre>
  );
}

function Guide({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group mt-4 border border-gray-200 rounded-xl overflow-hidden">
      <summary className="flex items-center gap-2 px-4 py-3 bg-gray-50 cursor-pointer select-none hover:bg-gray-100 transition-colors">
        <span className="text-gray-400 text-xs group-open:rotate-90 inline-block transition-transform duration-150">▶</span>
        <span className="text-sm font-semibold text-gray-700">{title}</span>
      </summary>
      <div className="p-4 space-y-4 bg-white">{children}</div>
    </details>
  );
}

function EndpointBadge({ url }: { url: string }) {
  return (
    <div className="inline-flex items-center gap-2 bg-gray-900 rounded-lg px-3 py-2">
      <span className="text-xs font-bold text-green-400">GET</span>
      <span className="text-sm text-gray-200 font-mono">{url}</span>
    </div>
  );
}

function FetchButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-4 focus:ring-blue-200"
    >
      {loading ? (
        <><Spinner size="sm" />取得中...</>
      ) : (
        <><span>🚀</span>データを取得する</>
      )}
    </button>
  );
}

function SectionLabel({ step, title, color }: { step: string; title: string; color: "gray" | "orange" | "purple" }) {
  const badge = { gray: "bg-gray-700", orange: "bg-orange-500", purple: "bg-purple-600" }[color];
  const text = { gray: "text-gray-800", orange: "text-orange-800", purple: "text-purple-800" }[color];
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className={`${badge} text-white px-3 py-1 rounded-full text-xs font-bold tracking-wide whitespace-nowrap`}>{step}</span>
      <h3 className={`font-bold text-lg ${text}`}>{title}</h3>
    </div>
  );
}

function ResponseDisplay({ status, data, rawBody, error, httpStatus, prominentLoader = false }: ScenarioState & { prominentLoader?: boolean }) {
  if (status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
        <span className="text-4xl mb-2">📭</span>
        <p className="text-sm">ボタンを押してデータを取得してください</p>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-blue-500">
        <Spinner size={prominentLoader ? "lg" : "md"} />
        <p className={`mt-3 ${prominentLoader ? "text-base font-semibold" : "text-sm"} text-blue-600`}>
          {prominentLoader ? "レスポンス待機中..." : "取得中..."}
        </p>
        {prominentLoader && <p className="text-xs text-gray-400 mt-1">遅延が設定されています</p>}
      </div>
    );
  }

  // Network error (no data)
  if (status === "error" && !data) {
    return (
      <div className="rounded-xl bg-red-50 border-2 border-red-200 p-5">
        <div className="flex gap-3">
          <span className="text-3xl">❌</span>
          <div>
            <p className="font-bold text-red-800 text-lg">接続エラー</p>
            <p className="text-sm text-red-600 mt-1 font-mono bg-red-100 rounded px-2 py-1 break-all">{error}</p>
            <ul className="mt-2 text-sm text-red-700 space-y-0.5">
              <li>• Mockoon が起動していない</li>
              <li>• または MSW が無効</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const isHttpError = status === "error";
  const source = data?.source as string | undefined;
  const bannerColor = isHttpError
    ? "bg-red-50 border-red-200 text-red-800"
    : source?.startsWith("MSW")
    ? "bg-purple-50 border-purple-200 text-purple-800"
    : "bg-orange-50 border-orange-200 text-orange-800";
  const icon = isHttpError ? "⚠️" : source?.startsWith("MSW") ? "🟣" : "🟠";

  return (
    <div>
      <div className={`flex items-center gap-2 rounded-xl px-4 py-3 mb-4 text-sm font-medium border-2 ${bannerColor}`}>
        <span className="text-xl">{icon}</span>
        <span className="flex-1">
          {isHttpError ? (
            <><strong>HTTP {httpStatus}</strong> — {(data?.message as string) ?? error}</>
          ) : (
            <><strong>{source}</strong> からレスポンスが返ってきました{data?.message && <> — {data.message as string}</>}</>
          )}
        </span>
        {httpStatus && (
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${httpStatus >= 400 ? "bg-red-200 text-red-800" : "bg-green-200 text-green-800"}`}>
            {httpStatus}
          </span>
        )}
      </div>

      {Array.isArray(data?.users) && (data.users as unknown[]).length > 0 && (
        <div className="overflow-hidden rounded-xl border border-gray-200 mb-3">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {["ID", "名前", "役割 / 肩書き", "部署"].map((h) => (
                  <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data.users as Array<Record<string, unknown>>).map((u, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-400">{String(u.id ?? i + 1)}</td>
                  <td className="px-4 py-2 text-sm font-semibold text-gray-900">{String(u.name ?? "")}</td>
                  <td className="px-4 py-2 text-sm text-gray-600">{String(u.role ?? u.jobTitle ?? "")}</td>
                  <td className="px-4 py-2 text-sm text-gray-600">{String(u.department ?? u.company ?? "")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <details className="group">
        <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700 flex items-center gap-1 select-none">
          <span className="group-open:rotate-90 inline-block transition-transform">▶</span>
          レスポンス JSON を表示
        </summary>
        <pre className="mt-2 bg-gray-900 text-green-400 rounded-xl p-4 text-xs overflow-auto font-mono">
          {data !== null
            ? JSON.stringify(data, null, 2)
            : (rawBody ?? "(レスポンスボディなし)")}
        </pre>
      </details>
    </div>
  );
}

// ============================================================
// Guide content (code strings)
// ============================================================
const GUIDE_21_CLI = `npx @mockoon/cli start --data ./mockoon/01-static.json`;

const GUIDE_21_BODY = `{
  "source": "Mockoon",
  "timestamp": "{{now 'YYYY-MM-DD HH:mm:ss'}}",
  "message": "Mockoon の静的レスポンスです",
  "users": [
    { "id": 1, "name": "Mockoon User A", "role": "フロントエンドエンジニア", "department": "プロダクト開発部" },
    { "id": 2, "name": "Mockoon User B", "role": "バックエンドエンジニア", "department": "プロダクト開発部" },
    { "id": 3, "name": "Mockoon User C", "role": "UIデザイナー", "department": "デザイン部" }
  ]
}`;

const GUIDE_22_CLI = `npx @mockoon/cli start --data ./mockoon/02-faker.json`;

const GUIDE_22_TEMPLATE = `{
  "source": "Mockoon (Faker.js)",
  "users": [
    {{#repeat 3}}
    {
      "id": {{@index}},
      "name": "{{faker 'person.fullName'}}",
      "email": "{{faker 'internet.email'}}",
      "role": "{{faker 'person.jobTitle'}}",
      "department": "{{faker 'commerce.department'}}"
    }{{#unless @last}},{{/unless}}
    {{/repeat}}
  ]
}`;

const GUIDE_23_CLI = `npx @mockoon/cli start --data ./mockoon/03-conditional.json`;

const GUIDE_23_RULES = `GET /users にレスポンスを2つ設定:

[レスポンス 1] status=error のとき → HTTP 500
  ルール: query param "status" equals "error"
  Body: {
    "source": "Mockoon",
    "error": true,
    "message": "500 Internal Server Error が返りました",
    "detail": "クエリパラメータ status=error が送信されたため"
  }

[レスポンス 2] デフォルト → HTTP 200
  ルール: なし (default: true)
  Body: {
    "source": "Mockoon",
    "users": [
      { "id": 1, "name": "Mockoon User A", "role": "フロントエンドエンジニア", "department": "プロダクト開発部" },
      { "id": 2, "name": "Mockoon User B", "role": "バックエンドエンジニア", "department": "プロダクト開発部" }
    ]
  }`;

const GUIDE_23_JSON = `"rules": [
  {
    "target": "query",
    "modifier": "status",
    "value": "error",
    "operator": "equals"
  }
]`;

const GUIDE_31_HANDLERS = `import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("http://localhost:3001/users", () => {
    return HttpResponse.json({
      source: "MSW",
      message: "MSW の基本レスポンスです",
      users: [
        { id: 1, name: "山田 太郎", role: "フロントエンドエンジニア", department: "プロダクト開発部" },
        { id: 2, name: "鈴木 花子", role: "バックエンドエンジニア", department: "プロダクト開発部" },
        { id: 3, name: "田中 次郎", role: "UIデザイナー", department: "デザイン部" },
      ],
    });
  }),
];`;

const GUIDE_31_BROWSER = `import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);`;

const GUIDE_31_START = `// page.tsx — トグル ON 時にブラウザで Service Worker を起動
const { worker } = await import("@/mocks/browser");
await worker.start({ onUnhandledRequest: "bypass" });`;

const GUIDE_32_HANDLERS = `http.get("http://localhost:3001/users", ({ request }) => {
  const url = new URL(request.url);
  const type = url.searchParams.get("type");

  if (type === "B") {
    return HttpResponse.json({
      source: "MSW",
      scenario: "type-B",
      users: [
        { id: 10, name: "デザイナー A", role: "UIデザイナー", department: "デザイン部" },
        { id: 11, name: "デザイナー B", role: "UXデザイナー", department: "デザイン部" },
      ],
    });
  }

  // type=A またはデフォルト
  return HttpResponse.json({
    source: "MSW",
    scenario: "type-A",
    users: [
      { id: 1, name: "山田 太郎", role: "フロントエンドエンジニア", department: "プロダクト開発部" },
    ],
  });
})`;

const GUIDE_33_HANDLERS = `import { http, HttpResponse, delay } from "msw";

http.get("http://localhost:3001/users", async ({ request }) => {
  const withDelay =
    new URL(request.url).searchParams.get("delay") === "true";

  if (withDelay) {
    await delay(2000); // 2000ms 待機
  }

  return HttpResponse.json({
    source: "MSW",
    users: [
      { id: 1, name: "山田 太郎", role: "フロントエンドエンジニア", department: "プロダクト開発部" },
      { id: 2, name: "鈴木 花子", role: "バックエンドエンジニア", department: "プロダクト開発部" },
    ],
  });
})`;

// ============================================================
// Main Page
// ============================================================
export default function Home() {
  const [mswEnabled, setMswEnabled] = useState(false);
  const [isMswToggling, setIsMswToggling] = useState(false);
  const workerRef = useRef<SetupWorker | null>(null);

  const step0 = useScenario();
  const step21 = useScenario();
  const step22 = useScenario();
  const step23 = useScenario();
  const step31 = useScenario();
  const step32 = useScenario();
  const step33 = useScenario();

  const [step23Param, setStep23Param] = useState<"ok" | "error">("ok");
  const [step32Param, setStep32Param] = useState<"A" | "B">("A");

  const API_BASE = "http://localhost:3001";

  const toggleMsw = useCallback(async (enabled: boolean) => {
    setIsMswToggling(true);
    try {
      if (enabled) {
        const { worker } = await import("@/mocks/browser");
        await worker.start({ onUnhandledRequest: "bypass" });
        workerRef.current = worker;
      } else {
        workerRef.current?.stop();
        workerRef.current = null;
      }
      setMswEnabled(enabled);
    } catch (e) {
      console.error("MSW toggle failed:", e);
    } finally {
      setIsMswToggling(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <span className="text-3xl">🔧</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">API モックデモ</h1>
            <p className="text-xs text-gray-500 font-medium tracking-wide">Mockoon × MSW</p>
          </div>
          {mswEnabled && (
            <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 text-purple-800 border border-purple-200 rounded-full text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              MSW 有効
            </span>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">

        {/* ======== STEP 0 ======== */}
        <section>
          <SectionLabel step="STEP 0" title="アプリ起動確認" color="gray" />
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-4">
              バックエンド API が存在しない状態でリクエストを送ると、エラーになることを確認します。
            </p>
            <div className="mb-4"><EndpointBadge url={`${API_BASE}/users`} /></div>
            <FetchButton onClick={() => step0.execute(`${API_BASE}/users`)} loading={step0.status === "loading"} />
            <div className="mt-4">
              <ResponseDisplay status={step0.status} data={step0.data} rawBody={step0.rawBody} error={step0.error} httpStatus={step0.httpStatus} />
            </div>
          </div>
        </section>

        {/* ======== MOCKOON SECTION ======== */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <span className="text-2xl">🟠</span>
            <h2 className="text-2xl font-bold text-orange-700">Mockoon デモ</h2>
            <div className="flex-1 h-px bg-orange-200" />
          </div>

          <div className="space-y-6">

            {/* STEP 2.1 */}
            <section>
              <SectionLabel step="STEP 2.1" title="静的レスポンス" color="orange" />
              <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-6">
                <p className="text-sm text-gray-600 mb-4">
                  Mockoon GUI でルートを作成し固定のレスポンスを設定します。設定は JSON でエクスポートして共有できます。
                  デモ用の設定ファイルは <code className="bg-gray-100 px-1 rounded font-mono">mockoon/01-static.json</code> に配置済みです。
                </p>
                <div className="mb-4"><EndpointBadge url={`${API_BASE}/users`} /></div>
                <FetchButton onClick={() => step21.execute(`${API_BASE}/users`)} loading={step21.status === "loading"} />
                <div className="mt-4">
                  <ResponseDisplay status={step21.status} data={step21.data} rawBody={step21.rawBody} error={step21.error} httpStatus={step21.httpStatus} />
                </div>
                <Guide title="🟠 Mockoon 設定ガイド (2.1)">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">CLIで起動</p>
                    <CodeBlock code={GUIDE_21_CLI} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">レスポンスボディ (mockoon/01-static.json)</p>
                    <CodeBlock code={GUIDE_21_BODY} />
                  </div>
                  <p className="text-xs text-gray-500">
                    GUI では「New environment → Add HTTP route → GET /users → レスポンスボディを設定 → ▶ 起動」の手順で設定できます。
                    設定後 File → Export → Environment で JSON を書き出せます。
                  </p>
                </Guide>
              </div>
            </section>

            {/* STEP 2.2 */}
            <section>
              <SectionLabel step="STEP 2.2" title="Faker.js によるダミーデータ生成" color="orange" />
              <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-6">
                <p className="text-sm text-gray-600 mb-4">
                  Mockoon には <strong>Faker.js</strong> テンプレートが組み込まれており、
                  毎回ランダムなダミーデータを生成できます。
                  何度かボタンを押すと毎回異なるデータが返ることを確認できます。
                </p>
                <div className="mb-4"><EndpointBadge url={`${API_BASE}/users`} /></div>
                <FetchButton onClick={() => step22.execute(`${API_BASE}/users`)} loading={step22.status === "loading"} />
                <div className="mt-4">
                  <ResponseDisplay status={step22.status} data={step22.data} rawBody={step22.rawBody} error={step22.error} httpStatus={step22.httpStatus} />
                </div>
                <Guide title="🟠 Mockoon 設定ガイド (2.2)">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">CLIで起動（環境ファイルを切り替え）</p>
                    <CodeBlock code={GUIDE_22_CLI} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">Faker.js テンプレート (mockoon/02-faker.json)</p>
                    <CodeBlock code={GUIDE_22_TEMPLATE} />
                  </div>
                  <p className="text-xs text-gray-500">
                    <code className="bg-gray-100 px-1 rounded">{`{{faker 'module.method'}}`}</code> の形式でデータを生成します。
                    <code className="bg-gray-100 px-1 rounded">{`{{#repeat N}}`}</code> で繰り返し生成も可能です。
                  </p>
                </Guide>
              </div>
            </section>

            {/* STEP 2.3 */}
            <section>
              <SectionLabel step="STEP 2.3" title="条件分岐（パラメータによるレスポンス切り替え）" color="orange" />
              <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-6">
                <p className="text-sm text-gray-600 mb-4">
                  クエリパラメータ <code className="bg-gray-100 px-1 rounded font-mono">status</code> の値によって、
                  200 OK または 500 Error を返すルールを Mockoon に設定します。
                </p>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700">status パラメータ:</span>
                  <div className="flex gap-2">
                    {(["ok", "error"] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => setStep23Param(v)}
                        className={`px-4 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${
                          step23Param === v
                            ? v === "error" ? "bg-red-500 border-red-500 text-white" : "bg-green-500 border-green-500 text-white"
                            : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4"><EndpointBadge url={`${API_BASE}/users?status=${step23Param}`} /></div>
                <FetchButton onClick={() => step23.execute(`${API_BASE}/users?status=${step23Param}`)} loading={step23.status === "loading"} />
                <div className="mt-4">
                  <ResponseDisplay status={step23.status} data={step23.data} rawBody={step23.rawBody} error={step23.error} httpStatus={step23.httpStatus} />
                </div>
                <Guide title="🟠 Mockoon 設定ガイド (2.3)">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">CLIで起動</p>
                    <CodeBlock code={GUIDE_23_CLI} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">ルール設定（GUI / JSON の内容）</p>
                    <CodeBlock code={GUIDE_23_RULES} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">ルールの JSON 定義 (mockoon/03-conditional.json より抜粋)</p>
                    <CodeBlock code={GUIDE_23_JSON} />
                  </div>
                </Guide>
              </div>
            </section>

          </div>
        </div>

        {/* ======== MSW TOGGLE ======== */}
        <div className={`rounded-2xl p-6 border-2 transition-colors duration-300 ${mswEnabled ? "bg-purple-50 border-purple-400" : "bg-gray-100 border-gray-300"}`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-purple-800 flex items-center gap-2">
                <span>🟣</span> MSW (Mock Service Worker)
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                有効にするとブラウザレベルでリクエストをインターセプトします。
                Mockoon が起動していても MSW が優先されます。
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              {isMswToggling && <Spinner size="sm" />}
              <span className={`text-sm font-bold ${mswEnabled ? "text-purple-700" : "text-gray-400"}`}>
                {mswEnabled ? "ON" : "OFF"}
              </span>
              <button
                onClick={() => toggleMsw(!mswEnabled)}
                disabled={isMswToggling}
                className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 ${mswEnabled ? "bg-purple-600" : "bg-gray-300"}`}
                role="switch"
                aria-checked={mswEnabled}
              >
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-200 ${mswEnabled ? "translate-x-9" : "translate-x-1"}`} />
              </button>
            </div>
          </div>
        </div>

        {/* ======== MSW SECTION ======== */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <span className="text-2xl">🟣</span>
            <h2 className="text-2xl font-bold text-purple-700">MSW デモ</h2>
            <div className="flex-1 h-px bg-purple-200" />
          </div>

          {!mswEnabled && (
            <div className="bg-yellow-50 border border-yellow-300 rounded-xl px-4 py-3 mb-6 text-sm text-yellow-800 flex items-center gap-2">
              <span>⚠️</span>
              MSW が無効です。上のトグルで有効にしてからお試しください。
            </div>
          )}

          <div className="space-y-6">

            {/* STEP 3.1 */}
            <section>
              <SectionLabel step="STEP 3.1" title="MSW への切り替え" color="purple" />
              <div className="bg-white rounded-xl shadow-sm border border-purple-100 p-6">
                <p className="text-sm text-gray-600 mb-4">
                  MSW を有効にすると、同じエンドポイントへのリクエストがブラウザ内 Service Worker でインターセプトされます。
                  <strong>Mockoon サーバーへのリクエストは発生しません。</strong>
                </p>
                <div className="mb-4"><EndpointBadge url={`${API_BASE}/users`} /></div>
                <FetchButton onClick={() => step31.execute(`${API_BASE}/users`)} loading={step31.status === "loading"} />
                <div className="mt-4">
                  <ResponseDisplay status={step31.status} data={step31.data} rawBody={step31.rawBody} error={step31.error} httpStatus={step31.httpStatus} />
                </div>
                <Guide title="🟣 MSW 設定ガイド (3.1)">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">src/mocks/handlers.ts — ハンドラー定義</p>
                    <CodeBlock code={GUIDE_31_HANDLERS} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">src/mocks/browser.ts — Worker セットアップ</p>
                    <CodeBlock code={GUIDE_31_BROWSER} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">起動コード (page.tsx)</p>
                    <CodeBlock code={GUIDE_31_START} />
                  </div>
                  <p className="text-xs text-gray-500">
                    Service Worker は同一オリジンから配信する必要があります。
                    <code className="bg-gray-100 px-1 rounded">public/mockServiceWorker.js</code> は
                    <code className="bg-gray-100 px-1 rounded">npx msw init public/</code> で生成済みです。
                  </p>
                </Guide>
              </div>
            </section>

            {/* STEP 3.2 */}
            <section>
              <SectionLabel step="STEP 3.2" title="レスポンスの出し分け" color="purple" />
              <div className="bg-white rounded-xl shadow-sm border border-purple-100 p-6">
                <p className="text-sm text-gray-600 mb-4">
                  クエリパラメータ <code className="bg-gray-100 px-1 rounded font-mono">type</code> の値によって
                  MSW が返すレスポンスを切り替えます（エンジニア系 or デザイナー系）。
                </p>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700">type パラメータ:</span>
                  <div className="flex gap-2">
                    {(["A", "B"] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => setStep32Param(v)}
                        className={`px-4 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${
                          step32Param === v
                            ? "bg-purple-600 border-purple-600 text-white"
                            : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        type={v}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4"><EndpointBadge url={`${API_BASE}/users?type=${step32Param}`} /></div>
                <FetchButton onClick={() => step32.execute(`${API_BASE}/users?type=${step32Param}`)} loading={step32.status === "loading"} />
                <div className="mt-4">
                  <ResponseDisplay status={step32.status} data={step32.data} rawBody={step32.rawBody} error={step32.error} httpStatus={step32.httpStatus} />
                </div>
                <Guide title="🟣 MSW 設定ガイド (3.2)">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">src/mocks/handlers.ts — 条件分岐</p>
                    <CodeBlock code={GUIDE_32_HANDLERS} />
                  </div>
                </Guide>
              </div>
            </section>

            {/* STEP 3.3 */}
            <section>
              <SectionLabel step="STEP 3.3" title="レスポンス遅延 delay()" color="purple" />
              <div className="bg-white rounded-xl shadow-sm border border-purple-100 p-6">
                <p className="text-sm text-gray-600 mb-4">
                  <code className="bg-gray-100 px-1 rounded font-mono">delay()</code> を使ってレスポンスに 2 秒の遅延を設定しています。
                  ボタンを押してローディング UI を確認してください。
                </p>
                <div className="mb-1"><EndpointBadge url={`${API_BASE}/users?delay=true`} /></div>
                <p className="text-xs text-gray-400 mb-4 ml-1">※ delay(2000) — 2秒の遅延</p>
                <FetchButton onClick={() => step33.execute(`${API_BASE}/users?delay=true`)} loading={step33.status === "loading"} />
                <div className="mt-4">
                  <ResponseDisplay status={step33.status} data={step33.data} rawBody={step33.rawBody} error={step33.error} httpStatus={step33.httpStatus} prominentLoader />
                </div>
                <Guide title="🟣 MSW 設定ガイド (3.3)">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">src/mocks/handlers.ts — delay()</p>
                    <CodeBlock code={GUIDE_33_HANDLERS} />
                  </div>
                  <p className="text-xs text-gray-500">
                    <code className="bg-gray-100 px-1 rounded">delay(ms)</code> で固定遅延、
                    <code className="bg-gray-100 px-1 rounded">delay(&apos;real&apos;)</code> でランダム遅延を設定できます。
                    <code className="bg-gray-100 px-1 rounded">delay</code> は msw からインポートします。
                  </p>
                </Guide>
              </div>
            </section>

          </div>
        </div>

      </main>
    </div>
  );
}
