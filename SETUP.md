# 応接室予約システム - セットアップガイド

このドキュメントでは、応接室予約システムをゼロからセットアップする手順を説明します。

---

## 📋 必要なもの

- **Supabaseアカウント**（無料枠で十分）
- **EmailJSアカウント**（無料枠で十分）
- **Vercelアカウント**（無料枠で十分、デプロイ時）
- GitHubアカウント（Vercelデプロイ時）

---

## 🗄️ Step 1: Supabaseセットアップ

### 1-1. プロジェクト作成

1. [Supabase](https://supabase.com/)にアクセスしてサインアップ/ログイン
2. 「New Project」をクリック
3. プロジェクト名を入力（例: `meeting-room-booking`）
4. データベースパスワードを設定（メモしておく）
5. リージョンを選択（Northeast Asia (Tokyo) 推奨）
6. 「Create new project」をクリック

### 1-2. データベーステーブル作成

1. 左サイドバーの「SQL Editor」をクリック
2. 「New query」をクリック
3. `supabase_schema.sql` の内容をコピー&ペースト
4. 「Run」ボタンをクリックして実行
5. 成功メッセージが表示されればOK

### 1-3. APIキー取得

1. 左サイドバーの「Settings」→「API」をクリック
2. 以下をメモ:
   - **Project URL** (`https://xxxxxxxxxxxxx.supabase.co`)
   - **anon public key** (長い文字列)

### 1-4. Row Level Security (RLS) 確認

- `reservations` テーブル: 全員が読み取り・追加・削除可能
- `cancellation_logs` テーブル: 全員が読み取り・追加可能
- スキーマ作成時に自動設定済み

---

## 📧 Step 2: EmailJSセットアップ

### 2-1. アカウント作成

1. [EmailJS](https://www.emailjs.com/)にアクセスしてサインアップ
2. メールアドレスを認証

### 2-2. メールサービス追加

1. ダッシュボードから「Email Services」をクリック
2. 「Add New Service」をクリック
3. Gmailを選択（または他のメールサービス）
4. 「Connect Account」でGoogleアカウントを接続
5. Service IDをメモ（例: `service_xxxxxxx`）

### 2-3. メールテンプレート作成

1. 「Email Templates」をクリック
2. 「Create New Template」をクリック
3. テンプレート名: `president_room_notification`
4. 以下の内容を設定:

**Subject（件名）:**
```
【社長応接室】予約通知 - {{date}} {{start_time}}〜{{end_time}}
```

**Content（本文）:**
```
社長応接室の予約が入りました。

━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 予約情報
━━━━━━━━━━━━━━━━━━━━━━━━━━

🚪 部屋: {{room_name}}
📆 日時: {{reservation_datetime}}
👤 予約者: {{booker_name}}
🏢 来客社名: {{client_name}}
👥 人数: {{people_count}}名

━━━━━━━━━━━━━━━━━━━━━━━━━━

応接室予約システムより自動送信
```

5. 「Save」をクリック
6. Template IDをメモ（例: `template_xxxxxxx`）

### 2-4. Public Key取得

1. 「Account」→「General」をクリック
2. 「Public Key」をコピー（例: `xxxxxxxxxxxxxxxxxx`）

---

## ⚙️ Step 3: アプリケーション設定

### 3-1. `js/config.js` を編集

```javascript
const CONFIG = {
  SUPABASE: {
    URL: 'https://xxxxxxxxxxxxx.supabase.co',  // ← Step 1-3で取得
    ANON_KEY: 'your-supabase-anon-key'         // ← Step 1-3で取得
  },

  EMAILJS: {
    PUBLIC_KEY: 'your-emailjs-public-key',     // ← Step 2-4で取得
    SERVICE_ID: 'service_xxxxxxx',             // ← Step 2-2で取得
    TEMPLATE_ID: 'template_xxxxxxx'            // ← Step 2-3で取得
  },

  // その他の設定は変更不要
};
```

### 3-2. ローカルで動作確認

1. ブラウザで `index.html` を開く
2. 開発者ツール（F12）でコンソールを確認
3. 以下が表示されればOK:
   ```
   ✅ 設定ファイルの検証完了
   ✅ Supabase接続成功
   ✅ EmailJS初期化成功
   ```

---

## 🌐 Step 4: Vercelデプロイ

### 4-1. GitHubにプッシュ

```bash
# 初回のみ
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/meeting-room-booking.git
git push -u origin main
```

### 4-2. Vercelでデプロイ

1. [Vercel](https://vercel.com/)にアクセスしてサインアップ
2. 「New Project」をクリック
3. GitHubリポジトリを接続
4. プロジェクトを選択
5. 「Deploy」をクリック

**完了！** デプロイが完了するとURLが発行されます。

---

## 🔧 トラブルシューティング

### Supabase接続エラー

```
❌ Supabase接続エラー
```

**原因:**
- URLまたはANON KEYが間違っている
- プロジェクトが一時停止している（7日間非アクティブで自動停止）

**対処法:**
1. `js/config.js` のURL・KEYを再確認
2. Supabaseダッシュボードでプロジェクトが実行中か確認

### メール送信エラー

```
❌ メール送信エラー
```

**原因:**
- EmailJSのService IDまたはTemplate IDが間違っている
- Gmailの認証が切れている

**対処法:**
1. `js/config.js` のEmailJS設定を再確認
2. EmailJSダッシュボードでサービスが接続済みか確認

### 重複予約が防げない

**原因:**
- Supabaseのスキーマが正しく作成されていない

**対処法:**
1. Supabaseの「Table Editor」で `reservations` テーブルを確認
2. なければ `supabase_schema.sql` を再実行

---

## 📱 動作確認チェックリスト

- [ ] ガントチャートが表示される
- [ ] 新規予約ができる
- [ ] カレンダーで複数日選択できる
- [ ] 重複予約が拒否される
- [ ] 予約詳細モーダルが開く
- [ ] 予約キャンセルができる
- [ ] 管理者ログイン（パスワード: `Shinwa_417`）
- [ ] 管理者ダッシュボードの統計が表示される
- [ ] 印刷プレビューが正しく表示される
- [ ] 社長応接室予約時にメールが届く
- [ ] スマホでも正しく表示される

---

## 🎉 完了！

セットアップが完了しました！

次は `README.md` を参照して、システムの使い方を確認してください。
