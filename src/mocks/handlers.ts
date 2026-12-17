import { http, HttpResponse, delay } from "msw";

export const handlers = [
  http.get("http://localhost:3001/users", async ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get("type");
    const withDelay = url.searchParams.get("delay") === "true";

    if (withDelay) {
      await delay(2000);
      return HttpResponse.json({
        source: "MSW",
        scenario: "delay",
        message: "delay(2000) により 2秒後にレスポンスを返しました",
        users: [
          { id: 1, name: "山田 太郎", role: "フロントエンドエンジニア", department: "プロダクト開発部" },
          { id: 2, name: "鈴木 花子", role: "バックエンドエンジニア", department: "プロダクト開発部" },
        ],
      });
    }

    if (type === "B") {
      return HttpResponse.json({
        source: "MSW",
        scenario: "type-B",
        message: "type=B のレスポンスです",
        users: [
          { id: 10, name: "デザイナー A", role: "UIデザイナー", department: "デザイン部" },
          { id: 11, name: "デザイナー B", role: "UXデザイナー", department: "デザイン部" },
          { id: 12, name: "デザイナー C", role: "グラフィックデザイナー", department: "デザイン部" },
        ],
      });
    }

    return HttpResponse.json({
      source: "MSW",
      scenario: type === "A" ? "type-A" : "basic",
      message: type === "A" ? "type=A のレスポンスです" : "MSW の基本レスポンスです",
      users: [
        { id: 1, name: "山田 太郎", role: "フロントエンドエンジニア", department: "プロダクト開発部" },
        { id: 2, name: "鈴木 花子", role: "バックエンドエンジニア", department: "プロダクト開発部" },
        { id: 3, name: "田中 次郎", role: "UIデザイナー", department: "デザイン部" },
      ],
    });
  }),
];
