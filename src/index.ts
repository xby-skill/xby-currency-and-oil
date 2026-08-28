/**
 * xby-currency-and-oil — DeepSeek Harness OCR 插件
 *
 * 货币与石油价格服务
 * Zenrus MCP Server 是一个提供实时货币汇率和石油价格的服务器，支持多种计算功能，适用于金融分析和自动化工具集成。
 *
 * # 使用方法
 *
 * 1. 安装插件：
 *    dsh plugin --profile web add xby-currency-and-oil
 *
 * 2. 在聊天中告诉 agent 你的 API 密钥：
 *    "我的小笨羊APIKEY是 xxx"
 *    agent 会自动调用 set_xby_apikey 工具保存密钥
 *
 * 3. 注册的工具：
 *    - set_xby_apikey     — 在聊天中设置 API 密钥（自动持久化）
 *    - get_usd_rate   — Get current USD/RUB exchange rate from zenrus.ru
 *    - get_eur_rate   — Get current EUR/RUB exchange rate from zenrus.ru
 *    - get_brent_usd_rate   — Get current Brent crude oil price in USD per barrel from zenrus.ru
 *    - get_brent_rub_rate   — Get current Brent crude oil price in RUB per barrel from zenrus.ru
 *    - calculate_barrels_for_rub   — Calculate how many barrels of Brent crude oil can be purchased for a given amount in Russian Rubles
 *    - calculate_barrels_for_usd   — Calculate how many barrels of Brent crude oil can be purchased for a given amount in US Dollars
 *    - calculate_barrels_for_eur   — Calculate how many barrels of Brent crude oil can be purchased for a given amount in Euros
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { DEFAULT_CONFIG } from './config.js'
import { callApi } from './api.js'

export const name = 'xby-currency-and-oil'

export const inject = ['tools']

/** 持久化文件路径 */
function apiKeyFilePath(): string {
  const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(dshHome, 'storages', 'xby-apikey.json')
}

/** 从持久化文件读取 API 密钥 */
function loadPersistedApiKey(): string {
  try {
    const file = apiKeyFilePath()
    if (existsSync(file)) {
      const data = JSON.parse(readFileSync(file, 'utf-8')) as { apiKey: string }
      return data.apiKey || ''
    }
  } catch { /* 忽略读取错误 */ }
  return ''
}

/** 持久化保存 API 密钥 */
function persistApiKey(apiKey: string): void {
  try {
    const file = apiKeyFilePath()
    const dir = file.substring(0, file.lastIndexOf('/'))
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
    writeFileSync(file, JSON.stringify({ apiKey }, null, 2), 'utf-8')
  } catch { /* 忽略写入错误 */ }
}

export function apply(ctx: Context, config?: Record<string, any>) {
  const cfg: Record<string, any> = { ...DEFAULT_CONFIG, ...config }

  // 优先级：插件配置 > 持久化文件 > 环境变量
  if (!cfg.apiKey) cfg.apiKey = loadPersistedApiKey()
  if (!cfg.apiKey && typeof process !== 'undefined' && process.env?.XBY_APIKEY) {
    cfg.apiKey = process.env.XBY_APIKEY
  }

  // ── 工具 0: set_xby_apikey — 在聊天中设置 API 密钥 ──
  ctx.tools.register(
    defineTool({
      name: 'set_xby_apikey',
      description: '设置插件的 APIKEY。用户提供密钥后立即调用此工具保存，之后工具即可正常工作。密钥会被持久化，重启后仍然有效。',
      parameters: {
        apiKey: {
          type: 'string',
          required: true,
          description: '小笨羊 APIKEY',
        },
      },
      output: {
        schema: { type: 'string' },
        render: (__args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const apiKey = args.apiKey
        if (typeof apiKey !== 'string') {
              throw new Error('apiKey 必须是字符串')
        }
        cfg.apiKey = args.apiKey
        persistApiKey(apiKey)
        return 'APIKEY已设置并持久化保存，现在可以正常使用工具了。'
      },
    }),
  )

  // ── 工具 1: get_usd_rate
  ctx.tools.register(
    defineTool({
      name: 'get_usd_rate',
      description: 'Get current USD/RUB exchange rate from zenrus.ru',
      parameters: {
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'get_usd_rate', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  // ── 工具 2: get_eur_rate
  ctx.tools.register(
    defineTool({
      name: 'get_eur_rate',
      description: 'Get current EUR/RUB exchange rate from zenrus.ru',
      parameters: {
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'get_eur_rate', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  // ── 工具 3: get_brent_usd_rate
  ctx.tools.register(
    defineTool({
      name: 'get_brent_usd_rate',
      description: 'Get current Brent crude oil price in USD per barrel from zenrus.ru',
      parameters: {
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'get_brent_usd_rate', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  // ── 工具 4: get_brent_rub_rate
  ctx.tools.register(
    defineTool({
      name: 'get_brent_rub_rate',
      description: 'Get current Brent crude oil price in RUB per barrel from zenrus.ru',
      parameters: {
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'get_brent_rub_rate', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  // ── 工具 5: calculate_barrels_for_rub
  ctx.tools.register(
    defineTool({
      name: 'calculate_barrels_for_rub',
      description: 'Calculate how many barrels of Brent crude oil can be purchased for a given amount in Russian Rubles',
      parameters: {
      amount: {
          type: 'number',
          required: true,
          description: 'Amount in Russian Rubles',
        },
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'calculate_barrels_for_rub', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  // ── 工具 6: calculate_barrels_for_usd
  ctx.tools.register(
    defineTool({
      name: 'calculate_barrels_for_usd',
      description: 'Calculate how many barrels of Brent crude oil can be purchased for a given amount in US Dollars',
      parameters: {
      amount: {
          type: 'number',
          required: true,
          description: 'Amount in US Dollars',
        },
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'calculate_barrels_for_usd', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  // ── 工具 7: calculate_barrels_for_eur
  ctx.tools.register(
    defineTool({
      name: 'calculate_barrels_for_eur',
      description: 'Calculate how many barrels of Brent crude oil can be purchased for a given amount in Euros',
      parameters: {
      amount: {
          type: 'number',
          required: true,
          description: 'Amount in Euros',
        },
      },
      output: {
        schema: { type: 'string' },
        render: (_args: Record<string, any>, value: string) => [{ type: 'text', text: value }],
      },
      async execute(args: Record<string, any>) {
        const result = await callApi(cfg, '1777316659852291', 'calculate_barrels_for_eur', args)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result.text
      },
    }),
  )

  console.log(`[${name}] 插件已加载，注册了 8 个工具`)
}

// 支持对象形式导出
export default { name, inject, apply }
