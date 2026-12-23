# 一般公開と共有エピソード投稿の設定

このサイトは静的ファイルなので、GitHub Pagesなどに置いて公開できます。投稿を全員で共有するためにSupabaseの無料枠を使います。

## 1. Supabaseの設定

1. Supabaseでプロジェクトを作成します。
2. DashboardのSQL Editorで `supabase-setup.sql` の内容を実行します。
3. Project SettingsのAPI画面からProject URLとpublishable key（旧anon key）を確認します。
4. `supabase-config.js` の空欄に設定します。

```js
window.SUPABASE_URL = 'https://プロジェクトID.supabase.co';
window.SUPABASE_ANON_KEY = '公開用のpublishable key';
```

ブラウザーに置くのはpublishable keyだけです。`service_role` keyやsecret keyは絶対に置かないでください。

## 2. GitHub Pagesで公開

1. `outputs` の中身（`versions`フォルダーを除く）をGitHubリポジトリのルートに置きます。
2. GitHubのリポジトリ設定でPagesを開き、公開元ブランチとルートフォルダーを選びます。
3. 表示された公開URLを開き、クイズと投稿一覧を確認します。

## 投稿について

投稿はポケモン名と本文だけを保存し、本文は最大240文字です。閲覧・投稿は誰でもできます。匿名投稿なので、公開前に不適切な投稿の削除方法を決めてください。管理者はSupabaseのTable Editorから投稿を確認して削除できます。

公開する前に、SupabaseのSQL Editorで次のように削除できることを確認してください。

```sql
delete from public.pokemon_episodes where id = 123;
```

サイト利用者には投稿が公開されることを画面上に表示しています。投稿欄に個人情報を書かないよう案内してください。
