# 🎀 Magic Credential Setup Guide

Follow these steps to get your Client IDs and Secrets for the Hello Kitty Core Orchestrator!

## 🐙 GitHub
1.  Go to [GitHub Developer Settings](https://github.com/settings/developers).
2.  Select **OAuth Apps** -> **New OAuth App**.
3.  **App Name:** `Omni Hello Kitty`
4.  **Homepage URL:** `http://localhost:3000`
5.  **Authorization callback URL:** `http://localhost:8000/api/integrations/github/callback`
6.  Click **Register**, then **Generate a new client secret**.
7.  Add the **Client ID** and **Client Secret** to `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in `backend/.env`.

## 💬 Slack
1.  Go to [Slack API: Your Apps](https://api.slack.com/apps).
2.  Click **Create New App** -> **From scratch**.
3.  **App Name:** `Omni Copilot`
4.  In the sidebar, go to **OAuth & Permissions**.
5.  Under **Redirect URLs**, add `http://localhost:8000/api/integrations/slack/callback`.
6.  Scroll down to **Scopes** -> **User Token Scopes** and add:
    *   `channels:read`, `channels:history`, `chat:write`, `users:read`, `users:read.email`
7.  Go to **Basic Information** to find your **Client ID** and **Client Secret**.
8.  Add them to `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET` in `backend/.env`.

## 📝 Notion
1.  Go to [Notion My Integrations](https://www.notion.so/my-integrations).
2.  Click **+ New integration**.
3.  **Type:** Public (this is required for OAuth).
4.  **Redirect URI:** `http://localhost:8000/api/integrations/notion/callback`
5.  Copy your **Client ID** and **Client Secret**.
6.  Add them to `NOTION_CLIENT_ID` and `NOTION_CLIENT_SECRET` in `backend/.env`.

## 🎨 Discord
1. Go to [Discord Developers](https://discord.com/developers/applications).
2. **New Application** -> `Omni Discord`.
3. Go to **OAuth2** -> **General**.
4. Add Redirect URI: `http://localhost:8000/api/integrations/discord/callback`.
5. Copy **Client ID** and **Client Secret**.
6. Add them to `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` in `backend/.env`.
