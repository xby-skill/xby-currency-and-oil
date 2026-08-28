# xby-currency-and-oil

DeepSeek Harness (DSH) 的插件：货币与石油价格服务

Zenrus MCP Server 是一个提供实时货币汇率和石油价格的服务器，支持多种计算功能，适用于金融分析和自动化工具集成。

## 功能

- **set_xby_apikey** — 在聊天中设置 API 密钥（自动持久化，重启有效）
- **get_usd_rate** — Get current USD/RUB exchange rate from zenrus.ru
- **get_eur_rate** — Get current EUR/RUB exchange rate from zenrus.ru
- **get_brent_usd_rate** — Get current Brent crude oil price in USD per barrel from zenrus.ru
- **get_brent_rub_rate** — Get current Brent crude oil price in RUB per barrel from zenrus.ru
- **calculate_barrels_for_rub** — Calculate how many barrels of Brent crude oil can be purchased for a given amount in Russian Rubles
- **calculate_barrels_for_usd** — Calculate how many barrels of Brent crude oil can be purchased for a given amount in US Dollars
- **calculate_barrels_for_eur** — Calculate how many barrels of Brent crude oil can be purchased for a given amount in Euros

## 安装

### 方式一：从 GitHub 直接安装（推荐）

```bash
# 格式: dsh plugin --profile <profile> add github:<owner>/<repo>
dsh plugin --profile web add github:xby_skill/xby-currency-and-oil
```

### 方式二：从本地目录安装（开发模式）

```bash
# 仅用于本地开发调试
dsh plugin --profile web add /absolute/path/to/xby-currency-and-oil
```

### 方式三：通过 cordis.patch.yml 开发调试

```bash
dsh web --profile web --patch /absolute/path/to/dsh-ocr-plugin/cordis.patch.yml
```



## 配置

### 获取 API 密钥

前往 [小笨羊官网](https://xiaobenyang.com) 注册并获取 API 密钥。
