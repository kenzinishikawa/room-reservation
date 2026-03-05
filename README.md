# 🏢 応接室予約システム（Stage 3 完成版）

本格的な会議室予約管理システム。Supabaseによるリアルタイムデータ同期、EmailJSによる自動メール通知、A4印刷機能を搭載。

---

## ✨ 主な機能

### 📊 予約管理機能
- **ガントチャート表示**（日単位・平日のみ）
- **複数日同時予約**（カレンダーで選択）
- **重複予約の自動検出**
- **30分刻みの予約**（7:00〜18:00）
- **リアルタイム同期**（複数端末で即座に反映）

### 🖨️ 印刷機能
- **A4横向き印刷**（掲示板用）
- **日別予約表**（フォント大きめ）
- **部屋別カラーコーディング**

### 📧 メール通知
- **社長応接室予約時**に自動メール送信
- 宛先: `soumu@shinwa417.co.jp`
- 予約情報（日時・予約者・来客社名・人数）を含む

### 🔐 管理者機能
- **稼働率**（今月の利用率）
- **人気部屋**（最も予約が多い部屋）
- **予約一覧**（全予約の確認）
- **キャンセル履歴**（取り消しログ）
- パスワード: `Shinwa_417`

### 📱 レスポンシブ対応
- **iPhone / Android** 完全対応
- **タブレット / PC** 最適化済み

---

## 🏗️ 技術スタック

| 技術 | 用途 |
|------|------|
| **HTML/CSS/JavaScript** | フロントエンド（Vanilla JS） |
| **Supabase** | データベース（PostgreSQL）・リアルタイム同期 |
| **EmailJS** | メール通知（社長応接室予約時） |
| **Vercel** | ホスティング（無料） |

---

## 📂 ファイル構成

```
応接室予約システム/
├── index.html                  # メインHTML
├── css/
│   └── style.css               # スタイルシート（印刷CSS含む）
├── js/
│   ├── config.js               # 設定ファイル（Supabase/EmailJS）
│   ├── supabase-client.js      # データベース操作
│   ├── email.js                # メール送信
│   ├── calendar.js             # カレンダー機能
│   ├── gantt.js                # ガントチャート
│   ├── print.js                # A4印刷
│   └── app.js                  # メインアプリケーション
├── supabase_schema.sql         # データベーススキーマ
├── SETUP.md                    # セットアップ手順書
├── README.md                   # このファイル
├── vercel.json                 # Vercelデプロイ設定
└── .gitignore
```

---

## 🚀 セットアップ

詳細は **[SETUP.md](./SETUP.md)** を参照してください。

### クイックスタート

1. **Supabaseプロジェクト作成**
   - `supabase_schema.sql` を実行
   - Project URL と ANON KEY を取得

2. **EmailJSアカウント作成**
   - メールサービスを接続
   - テンプレート作成
   - Public Key, Service ID, Template ID を取得

3. **設定ファイル編集**
   ```javascript
   // js/config.js
   const CONFIG = {
     SUPABASE: {
       URL: 'your-supabase-url',
       ANON_KEY: 'your-anon-key'
     },
     EMAILJS: {
       PUBLIC_KEY: 'your-public-key',
       SERVICE_ID: 'your-service-id',
       TEMPLATE_ID: 'your-template-id'
     }
   };
   ```

4. **Vercelにデプロイ**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   # Vercel ダッシュボードから接続
   ```

---

## 🎯 使い方

### 一般ユーザー（予約）

#### 1️⃣ 予約する
1. 「新規予約」ボタンをクリック
2. 部屋を選択
3. カレンダーで複数日をクリック選択
4. 開始・終了時刻を選択（30分刻み）
5. 予約者名・来客社名・人数を入力
6. 「予約する」ボタンをクリック

#### 2️⃣ 予約を確認する
- ガントチャートで色付きバーをクリック
- 予約詳細モーダルが表示

#### 3️⃣ 予約をキャンセルする
- 予約詳細モーダルで「予約をキャンセル」ボタン
- 確認ダイアログで「OK」

#### 4️⃣ 印刷する（掲示板用）
1. 「印刷」ボタンをクリック
2. 印刷する日付を選択
3. 「印刷プレビュー」ボタンをクリック
4. ブラウザの印刷ダイアログから印刷

### 管理者

#### 1️⃣ ログイン
1. 右上の盾アイコンをクリック
2. パスワード入力: `Shinwa_417`
3. 「ログイン」ボタンをクリック

#### 2️⃣ ダッシュボード
- **統計カード**: 今月の予約件数・稼働率・人気部屋・キャンセル数
- **予約一覧タブ**: 全予約の確認
- **キャンセル履歴タブ**: 取り消しログ

---

## 🗄️ データベース

### テーブル構成

#### `reservations` テーブル
| カラム | 型 | 説明 |
|--------|-----|------|
| id | UUID | 主キー |
| room_name | TEXT | 部屋名 |
| date | DATE | 予約日 |
| start_time | TIME | 開始時刻 |
| end_time | TIME | 終了時刻 |
| booker_name | TEXT | 予約者名 |
| client_name | TEXT | 来客社名 |
| people_count | INTEGER | 使用人数（任意） |
| created_at | TIMESTAMP | 作成日時 |
| updated_at | TIMESTAMP | 更新日時 |

#### `cancellation_logs` テーブル
| カラム | 型 | 説明 |
|--------|-----|------|
| id | UUID | 主キー |
| reservation_id | UUID | 予約ID |
| room_name | TEXT | 部屋名 |
| date | DATE | 予約日 |
| start_time | TIME | 開始時刻 |
| end_time | TIME | 終了時刻 |
| booker_name | TEXT | 予約者名 |
| client_name | TEXT | 来客社名 |
| people_count | INTEGER | 使用人数 |
| cancelled_at | TIMESTAMP | キャンセル日時 |
| cancelled_by | TEXT | キャンセル者 |

---

## ⚙️ 設定

### 部屋設定

```javascript
ROOMS: [
  '社長応接室',  // 予約時にメール送信
  '応接１',
  '応接２',
  '応接３',
  '会議室',
  'エントランス'
]
```

### 時間設定

- **予約時間**: 7:00〜18:00（30分刻み）
- **表示モード**: 日単位（平日のみ）
- **予約可能期間**: 2026年3月1日〜2030年12月31日

### 管理者パスワード

```javascript
ADMIN_PASSWORD: 'Shinwa_417'
```

---

## 📊 稼働率の計算方法

```
稼働率 = (予約時間の合計 / 利用可能時間の合計) × 100

利用可能時間 = 6部屋 × 11時間/日 × 営業日数 × 60分
```

---

## 🔒 セキュリティ

### Row Level Security (RLS)

Supabaseで以下のポリシーを設定:

- **予約テーブル**: 全員が読み取り・追加・削除可能
- **キャンセルログ**: 全員が読み取り・追加可能

### 管理者認証

- フロントエンドでパスワードチェック
- 本番環境ではSupabase Authの利用を推奨

---

## 📱 動作環境

| デバイス | 対応状況 |
|---------|---------|
| iPhone (Safari) | ✅ 完全対応 |
| Android (Chrome) | ✅ 完全対応 |
| iPad | ✅ 完全対応 |
| Windows PC | ✅ 完全対応 |
| Mac | ✅ 完全対応 |

---

## 🆘 トラブルシューティング

### Supabase接続エラー

**症状**: `❌ Supabase接続エラー`

**対処法**:
1. `js/config.js` の URL と ANON KEY を確認
2. Supabaseプロジェクトが実行中か確認（7日間非アクティブで自動停止）

### メール送信失敗

**症状**: `❌ メール送信エラー`

**対処法**:
1. EmailJSのService ID と Template ID を確認
2. EmailJSダッシュボードでサービスが接続済みか確認

### 重複予約が防げない

**対処法**:
1. Supabaseの「Table Editor」で `reservations` テーブルを確認
2. スキーマが正しくない場合、`supabase_schema.sql` を再実行

---

## 🔜 今後の拡張案

- [ ] **繰り返し予約機能**（毎週月曜など）
- [ ] **予約変更機能**
- [ ] **CSV/PDFエクスポート**
- [ ] **予約承認フロー**
- [ ] **Slack/Teams通知**
- [ ] **複数拠点対応**
- [ ] **多言語対応**

---

## 📝 ライセンス

MIT License

---

## 👨‍💻 開発者

株式会社 新和　総務部

---

## 📞 お問い合わせ

予約システムに関するお問い合わせ:  
📧 **soumu@shinwa417.co.jp**

---

**バージョン**: Stage 3 完成版  
**最終更新**: 2026年2月26日
