import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import * as z from 'zod/v4'
import { formatIBAN, toTurkishSlug, validatePlate, validateTCKN } from '../src/index'

// Fonksiyon sonucunu MCP'nin beklediği cevap biçimine çevirir
const reply = (value: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(value) }],
})

function createServer() {
  const server = new McpServer({ name: 'turkish-utils', version: '0.1.0' })

  server.registerTool(
    'validate_tckn',
    {
      description:
        'TC kimlik numaralarının algoritmaya uygunluğunu kontrol eder. Numaranın gerçek bir kişiye ait olduğunu doğrulamaz.',
      inputSchema: z.object({
        numbers: z.array(z.string()).describe('Kontrol edilecek 11 haneli numaralar'),
      }),
    },
    async ({ numbers }) =>
      reply(numbers.map(number => ({ number, valid: validateTCKN(number) }))),
  )

  server.registerTool(
    'validate_plate',
    {
      description: 'Türkiye araç plakasının biçimini kontrol eder.',
      inputSchema: z.object({ plate: z.string().describe('Örnek: 34 ABC 123') }),
    },
    async ({ plate }) => reply({ plate, valid: validatePlate(plate) }),
  )

  server.registerTool(
    'format_iban',
    {
      description:
        'TR IBAN numarasını dörderli gruplar. Yalnızca biçime bakar, kontrol basamağını doğrulamaz.',
      inputSchema: z.object({ iban: z.string() }),
    },
    async ({ iban }) => {
      try {
        return reply({ formatted: formatIBAN(iban) })
      } catch (error) {
        return { ...reply({ error: (error as Error).message }), isError: true }
      }
    },
  )

  server.registerTool(
    'slugify_turkish',
    {
      description: 'Türkçe metni URL uyumlu slug hâline getirir.',
      inputSchema: z.object({ text: z.string() }),
    },
    async ({ text }) => reply({ slug: toTurkishSlug(text) }),
  )

  return server
}

void serveStdio(createServer)
// stdout protokole ait; log yalnızca stderr'e yazılır
console.error('turkish-utils MCP sunucusu çalışıyor')
