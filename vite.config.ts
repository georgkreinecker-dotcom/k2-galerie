import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import { wrapResForVercelStyleApi } from './api/_lib/connectResponseAdapter'

/** Gleiche Quellen wie Vite: .env, .env.local, .env.[mode], .env.[mode].local (später überschreibt früher). Nicht nur .env – sonst fehlen z. B. Secrets in .env.local. */
const ENV_KEYS_FOR_MIDDLEWARE = [
  'GITHUB_TOKEN',
  'GITHUB_REPO',
  'GITHUB_BRANCH',
  'STRIPE_SECRET_KEY',
  'STRIPE_PROXY_GET_LICENCE_ORIGIN',
  'PILOT_INVITE_SECRET',
  'RESEND_API_KEY',
  'RESEND_FROM',
  'ANTONIO_STAND_SCHLUESSEL',
] as const

function loadEnvFromFile(projectRoot: string): {
  GITHUB_TOKEN?: string
  GITHUB_REPO?: string
  GITHUB_BRANCH?: string
  STRIPE_SECRET_KEY?: string
  STRIPE_PROXY_GET_LICENCE_ORIGIN?: string
  PILOT_INVITE_SECRET?: string
  RESEND_API_KEY?: string
  RESEND_FROM?: string
  ANTONIO_STAND_SCHLUESSEL?: string
} {
  const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development'
  let fromFiles: Record<string, string> = {}
  try {
    fromFiles = loadEnv(mode, projectRoot, '')
  } catch {
    fromFiles = {}
  }
  const out: Record<string, string> = {}
  for (const key of ENV_KEYS_FOR_MIDDLEWARE) {
    const shell = process.env[key]?.trim()
    const file = fromFiles[key]?.trim()
    const v = shell || file
    if (v) out[key] = v
  }
  return out
}

// Plugin: Prüfe auf doppelte Exports BEVOR Build startet
const checkDuplicateExportsPlugin = () => {
  return {
    name: 'check-duplicate-exports',
    buildStart() {
      const files = ['components/ScreenshotExportAdmin.tsx']
      files.forEach((file) => {
        const filePath = path.resolve(__dirname, file)
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf8')
          const lines = content.split('\n')
          const exports = new Map<string, number[]>()
          
          lines.forEach((line: string, index: number) => {
            // Prüfe auf named exports: export { Something }
            const namedExportMatch = line.match(/export\s+\{\s*([^}]+)\s*\}/)
            if (namedExportMatch) {
              const exportNames = namedExportMatch[1].split(',').map((s: string) => s.trim())
              exportNames.forEach((name: string) => {
                if (!exports.has(name)) {
                  exports.set(name, [])
                }
                exports.get(name)!.push(index + 1)
              })
            }
            
            // Prüfe auf default export
            if (line.match(/export\s+default/)) {
              if (!exports.has('default')) {
                exports.set('default', [])
              }
              exports.get('default')!.push(index + 1)
            }
          })
          
          // Prüfe auf Duplikate
          const duplicates: Array<{ name: string; lines: number[] }> = []
          exports.forEach((lines, name) => {
            if (lines.length > 1) {
              duplicates.push({ name, lines })
            }
          })
          
          if (duplicates.length > 0) {
            console.error(`\n❌ FEHLER: Doppelte Exports in ${file}:`)
            duplicates.forEach(({ name, lines }) => {
              console.error(`   - "${name}" exportiert in Zeilen: ${lines.join(', ')}`)
            })
            throw new Error(`Doppelte Exports gefunden in ${file}. Bitte entfernen!`)
          }
        }
      })
    }
  }
}

// Plugin: Schreibe gallery-data.json beim Build automatisch + stelle sicher dass sie kopiert wird
const writeGalleryDataPlugin = () => {
  return {
    name: 'write-gallery-data',
    buildStart() {
      const publicDir = path.resolve(__dirname, 'public')
      const outputFile = path.join(publicDir, 'gallery-data.json')
      
      // Prüfe ob Export-Datei existiert (wird beim "Veröffentlichen" erstellt)
      const exportFile = path.join(__dirname, 'gallery-data-export.json')
      
      if (fs.existsSync(exportFile)) {
        // Kopiere Export-Datei nach public
        try {
          const data = fs.readFileSync(exportFile, 'utf8')
          fs.writeFileSync(outputFile, data, 'utf8')
          console.log('✅ gallery-data.json aus Export aktualisiert')
        } catch (e: any) {
          console.warn('⚠️ Fehler beim Kopieren der Export-Datei:', e?.message || String(e))
        }
      }
      
      // Falls keine Export-Datei und keine gallery-data.json existiert, erstelle Standard
      if (!fs.existsSync(outputFile)) {
        const defaultData = {
          martina: { name: 'Martina Kreinecker', email: '', phone: '' },
          georg: { name: 'Georg Kreinecker', email: '', phone: '' },
          gallery: {
            address: '',
            phone: '',
            email: '',
            website: '',
            internetadresse: '',
            adminPassword: '',
            welcomeImage: '',
            virtualTourImage: ''
          },
          artworks: [],
          events: [],
          documents: [],
          designSettings: {},
          exportedAt: new Date().toISOString()
        }
        
        fs.writeFileSync(outputFile, JSON.stringify(defaultData, null, 2), 'utf8')
        console.log('✅ gallery-data.json mit Standard-Daten erstellt')
      }
      
      // WICHTIG: Stelle sicher dass die Datei existiert und lesbar ist
      if (fs.existsSync(outputFile)) {
        const stats = fs.statSync(outputFile)
        console.log(`✅ gallery-data.json vorhanden: ${(stats.size / 1024).toFixed(1)} KB`)
      }
    }
  }
}

// Middleware für Backup-Upload
const writeBackupMiddleware = () => {
  return {
    name: 'write-backup-middleware',
    configureServer(server: any) {
      server.middlewares.use('/api/write-backup', (req: any, res: any, next: any) => {
        if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk: any) => { body += chunk })
          req.on('end', () => {
            try {
              const backupDir = path.resolve(__dirname, 'backup')
              if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true })
              }
              const outputFile = path.join(backupDir, 'k2-ai-memory-backup.json')
              
              // Validiere JSON
              try {
                JSON.parse(body)
              } catch (parseError) {
                res.writeHead(400, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: 'Ungültiges JSON-Format' }))
                return
              }
              
              // Schreibe Backup
              fs.writeFileSync(outputFile, body, 'utf8')
              
              res.writeHead(200, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ success: true, message: 'Backup erfolgreich gespeichert' }))
            } catch (e: any) {
              console.error('Backup-Fehler:', e)
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: e.message || 'Unbekannter Fehler' }))
            }
          })
        } else {
          next()
        }
      })
    }
  }
}

/** Lokal: gemeinsamer Antonio-Stand, gleiche API wie später auf Vercel. Datei nicht in public. */
const antonioStandMiddleware = () => {
  return {
    name: 'antonio-stand-middleware',
    configureServer(server: any) {
      server.middlewares.use('/api/antonio-stand', (req: any, res: any, next: any) => {
        const dataDir = path.resolve(__dirname, 'data', 'ristorante-antonio')
        const standFile = path.join(dataDir, 'stand.json')
        const maxBytes = 8 * 1024 * 1024
        const inhaltBrauchbar = (inhalt: any) => (
          inhalt && typeof inhalt === 'object'
          && typeof inhalt.name === 'string' && inhalt.name.trim()
          && Array.isArray(inhalt.karte) && inhalt.karte.length > 0
        )
        const paketNorm = (roh: any) => {
          if (!roh || typeof roh !== 'object' || !inhaltBrauchbar(roh.inhalt)) return null
          return {
            version: 1,
            updatedAt: typeof roh.updatedAt === 'string' && roh.updatedAt ? roh.updatedAt : new Date().toISOString(),
            inhalt: roh.inhalt,
            fotos: roh.fotos && typeof roh.fotos === 'object' ? roh.fotos : {},
          }
        }
        if (req.method === 'GET') {
          try {
            if (!fs.existsSync(standFile)) {
              res.writeHead(404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
              res.end(JSON.stringify({ error: 'Noch kein gemeinsamer Stand' }))
              return
            }
            const roh = JSON.parse(fs.readFileSync(standFile, 'utf8'))
            const paket = paketNorm(roh)
            if (!paket) {
              res.writeHead(404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
              res.end(JSON.stringify({ error: 'Noch kein gemeinsamer Stand' }))
              return
            }
            res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
            res.end(JSON.stringify(paket))
          } catch (e: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: e?.message || 'Lesen fehlgeschlagen' }))
          }
          return
        }
        if (req.method !== 'POST') {
          next()
          return
        }
        let body = ''
        req.on('data', (chunk: any) => {
          body += chunk
          if (body.length > maxBytes) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Daten zu groß' }))
            req.destroy()
          }
        })
        req.on('end', () => {
          try {
            const paket = paketNorm(JSON.parse(body || '{}'))
            if (!paket) {
              res.writeHead(400, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'Stand unvollständig. Speisekarte und Name müssen da sein.' }))
              return
            }
            let bisher: any = null
            if (fs.existsSync(standFile)) {
              try {
                bisher = paketNorm(JSON.parse(fs.readFileSync(standFile, 'utf8')))
              } catch {
                bisher = null
              }
            }
            const neuAnzahl = Array.isArray(paket.inhalt?.karte) ? paket.inhalt.karte.length : 0
            const altAnzahl = Array.isArray(bisher?.inhalt?.karte) ? bisher.inhalt.karte.length : 0
            if (bisher && altAnzahl >= 2 && neuAnzahl === 0) {
              res.writeHead(400, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'Leerer Stand überschreibt den vorhandenen nicht.' }))
              return
            }
            if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
            paket.updatedAt = new Date().toISOString()
            fs.writeFileSync(standFile, JSON.stringify(paket), 'utf8')
            const env = loadEnvFromFile(path.resolve(__dirname))
            const schluessel = String(env.ANTONIO_STAND_SCHLUESSEL || '').trim()
            if (schluessel) {
              void fetch('https://k2-galerie.vercel.app/api/antonio-stand', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Antonio-Schluessel': schluessel,
                  'X-Antonio-Hochbringen': '1',
                },
                body: JSON.stringify(paket),
              }).catch(() => {
                /* Lokal bleibt. Online kommt beim nächsten Speichern. */
              })
            }
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ success: true, updatedAt: paket.updatedAt }))
          } catch (e: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: e?.message || 'Speichern fehlgeschlagen' }))
          }
        })
      })
    },
  }
}

// Middleware für Vercel Status Check
const vercelStatusMiddleware = () => {
  return {
    name: 'vercel-status-middleware',
    configureServer(server: any) {
      server.middlewares.use('/api/vercel-status', (req: any, res: any, next: any) => {
        if (req.method === 'GET') {
          try {
            // Prüfe ob gallery-data.json existiert und aktuell ist
            const publicDir = path.resolve(__dirname, 'public')
            const galleryDataFile = path.join(publicDir, 'gallery-data.json')
            
            if (fs.existsSync(galleryDataFile)) {
              const stats = fs.statSync(galleryDataFile)
              const data = JSON.parse(fs.readFileSync(galleryDataFile, 'utf8'))
              const artworksCount = Array.isArray(data.artworks) ? data.artworks.length : 0
              
              // Datei ist "ready" wenn sie existiert und weniger als 5 Minuten alt ist
              const ageMinutes = (Date.now() - stats.mtime.getTime()) / (1000 * 60)
              const isRecent = ageMinutes < 5
              
              res.writeHead(200, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ 
                status: isRecent ? 'ready' : 'pending',
                message: isRecent ? 'Datei bereit' : 'Warte auf Deployment',
                artworks: artworksCount,
                lastModified: stats.mtime.toISOString(),
                ageMinutes: Math.round(ageMinutes * 10) / 10
              }))
            } else {
              res.writeHead(200, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ 
                status: 'pending',
                message: 'Datei noch nicht erstellt',
                artworks: 0
              }))
            }
          } catch (e: any) {
            console.error('Vercel Status Fehler:', e)
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ 
              status: 'error',
              error: e.message || 'Unbekannter Fehler'
            }))
          }
        } else {
          next()
        }
      })
    }
  }
}

// Middleware für API-Endpoint zum Schreiben der gallery-data.json + automatisches Git-Deployment
const writeGalleryDataMiddleware = () => {
  return {
    name: 'write-gallery-data-middleware',
    configureServer(server: any) {
      server.middlewares.use('/api/write-gallery-data', (req: any, res: any, next: any) => {
        if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk: any) => { body += chunk })
          req.on('end', () => {
            try {
              const publicDir = path.resolve(__dirname, 'public')
              // Stelle sicher dass public Ordner existiert
              if (!fs.existsSync(publicDir)) {
                fs.mkdirSync(publicDir, { recursive: true })
              }
              const outputFile = path.join(publicDir, 'gallery-data.json')
              
              // Validiere JSON bevor schreiben
              try {
                JSON.parse(body)
              } catch (parseError) {
                res.writeHead(400, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: 'Ungültiges JSON-Format' }))
                return
              }
              
              // Schreibe Datei
              fs.writeFileSync(outputFile, body, 'utf8')
              
              // Bestätige dass Datei existiert
              if (!fs.existsSync(outputFile)) {
                throw new Error('Datei wurde nicht erstellt')
              }
              
              const stats = fs.statSync(outputFile)
              
              // WICHTIG: Prüfe ob Datei Werke enthält
              let artworksCount = 0
              try {
                const fileContent = fs.readFileSync(outputFile, 'utf8')
                const jsonData = JSON.parse(fileContent)
                artworksCount = Array.isArray(jsonData.artworks) ? jsonData.artworks.length : 0
                console.log('✅ Datei geschrieben:', outputFile)
                console.log('📊 Dateigröße:', stats.size, 'Bytes')
                console.log('🎨 Werke in Datei:', artworksCount)
                
                if (artworksCount === 0) {
                  console.warn('⚠️ WARNUNG: Datei enthält keine Werke!')
                }
              } catch (parseError) {
                console.error('❌ Fehler beim Prüfen der Datei:', parseError)
                throw new Error('Datei enthält ungültiges JSON')
              }
              
              // Git Push synchron ausführen (mit Timeout)
              const { execSync } = require('child_process')
              const projectRoot = path.resolve(__dirname)
              
              // WICHTIG: Verwende absoluten Pfad ohne Leerzeichen-Probleme
              const gitScript = path.resolve(projectRoot, 'scripts', 'git-push-gallery-data.sh')
              
              // Prüfe ob Script existiert
              if (!fs.existsSync(gitScript)) {
                throw new Error(`Git-Script nicht gefunden: ${gitScript}`)
              }
              
              // Prüfe ob Script ausführbar ist
              try {
                fs.accessSync(gitScript, fs.constants.X_OK)
              } catch (e) {
                // Mache Script ausführbar falls nötig
                fs.chmodSync(gitScript, 0o755)
              }
              
              let gitOutput = ''
              let gitError = ''
              let gitSuccess = false
              let gitExitCode = 0
              
              try {
                console.log(`🔧 Führe Git-Script aus: ${gitScript}`)
                console.log(`📁 Working Directory: ${projectRoot}`)
                
                // Führe Git Push synchron aus (mit Timeout)
                // WICHTIG: Verwende absoluten Pfad und escape für Shell
                // WICHTIG: stdio: 'inherit' würde Output direkt zeigen, aber wir brauchen es als String
                // Verwende 'pipe' für stdout/stderr um beide zu erfassen
                gitOutput = execSync(`bash "${gitScript}"`, {
                  cwd: projectRoot,
                  timeout: 30000, // 30 Sekunden Timeout
                  maxBuffer: 1024 * 1024 * 10, // 10MB Buffer
                  encoding: 'utf8',
                  stdio: ['pipe', 'pipe', 'pipe'] // stdin, stdout, stderr
                }) as string
                gitSuccess = true
                console.log('✅ Git Push erfolgreich:', gitOutput.substring(0, 200))
              } catch (error: any) {
                // WICHTIG: Bei execSync wird stdout/stderr im error-Objekt gespeichert
                // Aber das Script leitet stderr nach stdout um (2>&1), also sollte alles in stdout sein
                // Erfasse alle möglichen Fehlerquellen
                gitExitCode = error.status || error.code || -1
                const errorParts: string[] = []
                
                // WICHTIG: execSync gibt stdout/stderr im error-Objekt zurück
                // Das Script leitet stderr nach stdout um (2>&1), also sollte alles in stdout sein
                const stdout = error.stdout ? String(error.stdout) : ''
                const stderr = error.stderr ? String(error.stderr) : ''
                const message = error.message ? String(error.message) : ''
                
                console.log('🔍 Fehler-Debug:', {
                  hasStdout: !!stdout,
                  stdoutLength: stdout.length,
                  hasStderr: !!stderr,
                  stderrLength: stderr.length,
                  hasMessage: !!message,
                  status: error.status,
                  code: error.code,
                  signal: error.signal,
                  errorKeys: Object.keys(error)
                })
                
                // Prüfe ob es ein spezifischer Fehler ist
                if (stdout.includes('keine Werke') || stdout.includes('WARNUNG: Datei enthält keine Werke')) {
                  gitError = `⚠️ Datei enthält keine Werke!\n\n${stdout}\n\nBitte zuerst Werke speichern bevor veröffentlicht wird.`
                } else {
                  // Sammle ALLE Fehlerinformationen - IMMER etwas zurückgeben!
                  if (stdout && stdout.trim().length > 0) {
                    // Zeige stdout IMMER, auch wenn kein expliziter Fehler erkannt wird
                    errorParts.push(`SCRIPT OUTPUT:\n${stdout}`)
                  }
                  
                  if (stderr && stderr.trim().length > 0) {
                    errorParts.push(`SCRIPT STDERR:\n${stderr}`)
                  }
                  
                  if (message && message.trim().length > 0) {
                    errorParts.push(`ERROR MESSAGE:\n${message}`)
                  }
                  
                  if (error.signal) {
                    errorParts.push(`SIGNAL: ${error.signal}`)
                  }
                  
                  if (error.status !== undefined) {
                    errorParts.push(`EXIT CODE: ${error.status}`)
                    gitExitCode = error.status
                  }
                  
                  if (error.code) {
                    errorParts.push(`ERROR CODE: ${error.code}`)
                  }
                  
                  // Falls immer noch nichts gefunden, zeige vollständiges Error-Objekt
                  if (errorParts.length === 0) {
                    try {
                      const errorStr = JSON.stringify(error, Object.getOwnPropertyNames(error), 2)
                      errorParts.push(`VOLLSTÄNDIGER FEHLER:\n${errorStr}`)
                    } catch {
                      errorParts.push(`FEHLER OBJEKT: ${String(error)}`)
                      errorParts.push(`FEHLER TYP: ${typeof error}`)
                      errorParts.push(`FEHLER KEYS: ${Object.keys(error).join(', ')}`)
                    }
                  }
                }
                
                // Vollständigen Fehler zusammenstellen - IMMER etwas zurückgeben!
                if (!gitError && errorParts.length > 0) {
                  gitError = errorParts.join('\n\n')
                } else if (!gitError) {
                  // Fallback: Zeige zumindest Exit Code und Message
                  gitError = `Git Push fehlgeschlagen!\n\nExit Code: ${gitExitCode}\nMessage: ${message || 'Keine Fehlermeldung verfügbar'}\n\nBitte prüfe die Konsole für Details.`
                }
                
                gitSuccess = false
                console.error('❌ Git Push Fehler Details:', {
                  scriptPath: gitScript,
                  projectRoot: projectRoot,
                  exitCode: gitExitCode,
                  stdoutLength: stdout.length,
                  stderrLength: stderr.length,
                  stdoutPreview: stdout.substring(0, 1000),
                  stderrPreview: stderr.substring(0, 1000),
                  errorPreview: gitError.substring(0, 1000),
                  fullError: error
                })
              }
              
              // ANSI-Escape-Codes entfernen (033/034 = Farben aus git-push Script)
              const stripAnsi = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '').replace(/\r/g, '')
              const cleanOutput = gitOutput ? stripAnsi(gitOutput).substring(0, 2000) : ''
              const cleanError = gitError ? stripAnsi(gitError).substring(0, 2000) : ''
              
              // Antwort senden mit Git Push Ergebnis
              res.writeHead(200, { 
                'Content-Type': 'application/json',
                'Last-Modified': stats.mtime.toUTCString()
              })
              res.end(JSON.stringify({ 
                success: true, 
                message: 'gallery-data.json erfolgreich geschrieben',
                size: stats.size,
                path: outputFile,
                artworksCount: artworksCount,
                git: {
                  output: cleanOutput,
                  error: cleanError,
                  success: gitSuccess,
                  exitCode: gitExitCode
                }
              }))
            } catch (e: any) {
              console.error('Fehler beim Schreiben:', e)
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: e.message || 'Unbekannter Fehler' }))
            }
          })
        } else {
          next()
        }
      })

      // Lokal: Kassa-Snapshot (iPad/Mac-Abgleich) – wie write-kassa-data auf Vercel, schreibt public/kassa-data-*.json
      const kassaFileForLocalDev = (tenantId: string, vk2Pilot?: string) => {
        if (tenantId === 'k2') return 'kassa-data-k2.json'
        if (tenantId === 'oeffentlich') return 'kassa-data-oeffentlich.json'
        if (tenantId === 'vk2' && vk2Pilot && /^\d{1,8}$/.test(vk2Pilot)) return `kassa-data-vk2-pilot-${vk2Pilot}.json`
        if (tenantId === 'vk2') return 'kassa-data-vk2.json'
        return 'kassa-data-k2.json'
      }
      server.middlewares.use('/api/write-kassa-data', (req: any, res: any, next: any) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        let body = ''
        req.on('data', (c: any) => {
          body += c
        })
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body || '{}')
            const t = String(parsed.tenantId || 'k2').toLowerCase()
            const pilot = parsed.vk2PilotId != null ? String(parsed.vk2PilotId).replace(/\D/g, '').slice(0, 8) : ''
            const name = kassaFileForLocalDev(
              t === 'oeffentlich' || t === 'vk2' || t === 'k2' ? t : 'k2',
              pilot && t === 'vk2' ? pilot : undefined
            )
            const publicDir = path.resolve(__dirname, 'public')
            if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true })
            const outPath = path.join(publicDir, name)
            const out: Record<string, unknown> = {
              tenantId: t === 'oeffentlich' || t === 'vk2' || t === 'k2' ? t : 'k2',
              version: 1,
              exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
              orders: Array.isArray(parsed.orders) ? parsed.orders : [],
              soldArtworks: Array.isArray(parsed.soldArtworks) ? parsed.soldArtworks : [],
              kassabuch: Array.isArray(parsed.kassabuch) ? parsed.kassabuch : [],
              customers: Array.isArray(parsed.customers) ? parsed.customers : [],
            }
            if (pilot && t === 'vk2') out.vk2PilotId = pilot
            fs.writeFileSync(outPath, JSON.stringify(out), 'utf8')
            const ord = (out.orders as any[]).length
            const sold = (out.soldArtworks as any[]).length
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(
              JSON.stringify({
                success: true,
                path: name,
                ordersCount: ord,
                soldCount: sold,
                kassabuchCount: (out.kassabuch as any[]).length,
                customersCount: (out.customers as any[]).length,
              })
            )
          } catch (e: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: e?.message || 'Fehler' }))
          }
        })
      })
      server.middlewares.use((req: any, res: any, next: any) => {
        const url = String(req.url || '')
        if (!url.startsWith('/api/kassa-data')) {
          next()
          return
        }
        if (req.method !== 'GET') {
          next()
          return
        }
        try {
          const u = new URL(url, 'http://local')
          const tenantId = (u.searchParams.get('tenantId') || 'k2').toLowerCase()
          const pilot = (u.searchParams.get('vk2PilotId') || '').replace(/\D/g, '').slice(0, 8)
          const name = kassaFileForLocalDev(tenantId, pilot && tenantId === 'vk2' ? pilot : undefined)
          const filePath = path.join(path.resolve(__dirname, 'public'), name)
          if (!fs.existsSync(filePath)) {
            res.writeHead(404, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Noch kein Kassa-Stand' }))
            return
          }
          const buf = fs.readFileSync(filePath, 'utf8')
          res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          res.end(buf)
        } catch (e: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: e?.message || 'Lesen fehlgeschlagen' }))
        }
      })

      // Ein-Klick einrichten: GitHub-Token in .env speichern (kein manuelles Bearbeiten der Datei nötig)
      server.middlewares.use('/api/save-github-env', async (req: any, res: any, next: any) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        const projectRoot = path.resolve(__dirname)
        const envPath = path.join(projectRoot, '.env')
        const send = (status: number, body: object) => {
          res.writeHead(status, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(body))
        }
        const body = await new Promise<string>((resolve, reject) => {
          const chunks: Buffer[] = []
          req.on('data', (chunk: Buffer) => chunks.push(chunk))
          req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
          req.on('error', reject)
        })
        try {
          const data = JSON.parse(body || '{}') as { token?: string; repo?: string; branch?: string }
          const token = (data.token || '').trim()
          const repo = (data.repo || 'georgkreinecker-dotcom/k2-galerie').trim()
          const branch = (data.branch || 'main').trim()
          if (!token) {
            send(200, { success: false, error: 'Token fehlt. Bitte GitHub-Token einfügen.' })
            return
          }
          let envContent = ''
          if (fs.existsSync(envPath)) {
            envContent = fs.readFileSync(envPath, 'utf8')
          }
          const lines = envContent.split(/\r?\n/)
          const out: string[] = []
          let hadToken = false
          let hadRepo = false
          let hadBranch = false
          for (const line of lines) {
            if (/^\s*GITHUB_TOKEN\s*=/.test(line)) {
              out.push(`GITHUB_TOKEN=${token}`)
              hadToken = true
              continue
            }
            if (/^\s*GITHUB_REPO\s*=/.test(line)) {
              out.push(`GITHUB_REPO=${repo}`)
              hadRepo = true
              continue
            }
            if (/^\s*GITHUB_BRANCH\s*=/.test(line)) {
              out.push(`GITHUB_BRANCH=${branch}`)
              hadBranch = true
              continue
            }
            out.push(line)
          }
          if (!hadToken) out.push(`GITHUB_TOKEN=${token}`)
          if (!hadRepo) out.push(`GITHUB_REPO=${repo}`)
          if (!hadBranch) out.push(`GITHUB_BRANCH=${branch}`)
          fs.writeFileSync(envPath, out.join('\n') + '\n', 'utf8')
          send(200, { success: true, message: 'Gespeichert. Bitte Dev-Server neu starten (Cursor-Terminal: Strg+C, dann npm run dev).' })
        } catch (e: any) {
          send(200, { success: false, error: e?.message || 'Speichern fehlgeschlagen' })
        }
      })

      // Token-Status (nur ob gesetzt, kein Wert) – damit du siehst ob Ein-Klick geht
      server.middlewares.use('/api/github-token-status', (req: any, res: any, next: any) => {
        if (req.method !== 'GET') { next(); return }
        const projectRoot = path.resolve(__dirname)
        const envFile = loadEnvFromFile(projectRoot)
        const token = process.env.GITHUB_TOKEN || envFile.GITHUB_TOKEN
        const ok = !!(token && String(token).trim().length > 0)
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          ok,
          message: ok ? 'Token aktiv – Ein-Klick möglich.' : 'Token fehlt. 🔑 Ein-Klick einrichten → Token eintragen → Speichern → Dev-Server neu starten (Strg+C, npm run dev).'
        }))
      })

      // Code-Update (Git): Ein Klick – mit GitHub-Token per API (kein Terminal nötig)
      server.middlewares.use('/api/run-git-push-gallery-data', async (req: any, res: any, next: any) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        const projectRoot = path.resolve(__dirname)
        const outputFile = path.join(projectRoot, 'public', 'gallery-data.json')
        const send = (status: number, body: object) => {
          res.writeHead(status, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(body))
        }
        if (!fs.existsSync(outputFile)) {
          send(200, { success: false, error: 'gallery-data.json fehlt. Zuerst „Code-Update (Git)“ klicken (schreibt zuerst die Datei).' })
          return
        }
        const envFile = loadEnvFromFile(projectRoot)
        const token = process.env.GITHUB_TOKEN || envFile.GITHUB_TOKEN
        const repo = process.env.GITHUB_REPO || envFile.GITHUB_REPO || 'georgkreinecker-dotcom/k2-galerie'
        const branch = process.env.GITHUB_BRANCH || envFile.GITHUB_BRANCH || 'main'
        if (token && repo) {
          try {
            const fileContent = fs.readFileSync(outputFile, 'utf8')
            const contentBase64 = Buffer.from(fileContent, 'utf8').toString('base64')
            const [owner, repoName] = repo.split('/')
            if (!owner || !repoName) {
              send(200, { success: false, error: 'GITHUB_REPO muss „owner/repo“ sein (z. B. georgkreinecker/k2Galerie).' })
              return
            }
            const opts = {
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
              }
            }
            const getUrl = `https://api.github.com/repos/${owner}/${repoName}/contents/public/gallery-data.json?ref=${branch}`
            const getRes = await fetch(getUrl, opts)
            let sha: string | undefined
            if (getRes.ok) {
              const data = (await getRes.json()) as { sha?: string }
              sha = data.sha
            }
            const putRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/contents/public/gallery-data.json`, {
              method: 'PUT',
              ...opts,
              body: JSON.stringify({
                message: `Update gallery-data.json (Stand ${new Date().toLocaleString('de-AT', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })})`,
                content: contentBase64,
                sha: sha || undefined,
                branch
              })
            })
            if (!putRes.ok) {
              const errBody = await putRes.text()
              send(200, { success: false, error: `GitHub API: ${putRes.status}`, output: errBody.substring(0, 800) })
              return
            }
            send(200, { success: true, message: 'Push ausgeführt', output: 'Datei per GitHub-API hochgeladen. Vercel baut in 1–2 Min.' })
            return
          } catch (e: any) {
            send(200, { success: false, error: e?.message || 'GitHub-API fehlgeschlagen', output: String(e).substring(0, 500) })
            return
          }
        }
        // Fallback: Script (wenn kein Token gesetzt)
        const gitScript = path.resolve(projectRoot, 'scripts', 'git-push-gallery-data.sh')
        if (!fs.existsSync(gitScript)) {
          send(200, { success: false, error: 'Git-Script nicht gefunden. Für Ein-Klick: GITHUB_TOKEN und GITHUB_REPO in .env setzen.' })
          return
        }
        try {
          const { execSync } = require('child_process')
          const gitOutput = execSync(`bash -l -c '"${gitScript}"'`, {
            cwd: projectRoot,
            timeout: 45000,
            maxBuffer: 1024 * 1024 * 10,
            encoding: 'utf8',
            stdio: ['pipe', 'pipe', 'pipe'],
            env: { ...process.env }
          }) as string
          const stripAnsi = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '').replace(/\r/g, '')
          send(200, { success: true, message: 'Push ausgeführt', output: stripAnsi(gitOutput).substring(0, 3000) })
        } catch (e: any) {
          const rawOut = (e.stdout != null ? String(e.stdout) : '') || (e.stderr != null ? String(e.stderr) : '') || ''
          const out = (rawOut || e.message || '').replace(/\x1b\[[0-9;]*m/g, '').replace(/\r/g, '').substring(0, 3500)
          send(200, {
            success: false,
            error: (e.message || 'Push fehlgeschlagen').substring(0, 500),
            output: out,
            scriptPath: gitScript
          })
        }
      })
    }
  }
}

/** Lokal: Testpilot-Einladung (PILOT_INVITE_SECRET + optional Resend aus .env). */
const devPilotInviteMiddleware = () => {
  return {
    name: 'dev-pilot-invite-middleware',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        const url = req.url || ''
        const projectRoot = path.resolve(__dirname)

        /** Resend-Status: kein PILOT_INVITE_SECRET nötig (Lizenzen-UI) */
        if (url.startsWith('/api/pilot-invite-mail-status')) {
          const envFile = loadEnvFromFile(projectRoot)
          if (envFile.RESEND_API_KEY) process.env.RESEND_API_KEY = envFile.RESEND_API_KEY
          const parsedUrl = new URL(url, 'http://localhost')
          req.query = Object.fromEntries(parsedUrl.searchParams.entries())
          if (req.method === 'OPTIONS') {
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
            res.writeHead(200)
            res.end()
            return
          }
          if (req.method === 'GET') {
            try {
              const statusUrl = pathToFileURL(path.join(projectRoot, 'api', '_lib', 'handlers', 'pilot-invite-mail-status.js')).href
              const mod = await import(statusUrl)
              await mod.default(req, wrapResForVercelStyleApi(res))
            } catch (e: any) {
              console.error('dev-pilot-invite-mail-status:', e)
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: (e?.message || 'Fehler').substring(0, 200) }))
            }
            return
          }
          next()
          return
        }

        if (!url.startsWith('/api/send-pilot-invite') && !url.startsWith('/api/validate-pilot-token')) {
          next()
          return
        }
        const envFile = loadEnvFromFile(projectRoot)
        const secret = (process.env.PILOT_INVITE_SECRET || envFile.PILOT_INVITE_SECRET || '').trim()
        if (!secret) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(
            JSON.stringify({
              error:
                'Lokal fehlt PILOT_INVITE_SECRET: In der Projekt-.env eine Zeile PILOT_INVITE_SECRET=… (mind. 32 Zeichen, z. B. openssl rand -hex 32) speichern, dann Seite neu laden und erneut senden. Auf Vercel dieselbe Variable setzen.',
            }),
          )
          return
        }
        process.env.PILOT_INVITE_SECRET = secret
        if (envFile.RESEND_API_KEY) process.env.RESEND_API_KEY = envFile.RESEND_API_KEY
        if (envFile.RESEND_FROM) process.env.RESEND_FROM = envFile.RESEND_FROM

        const parsedUrl = new URL(url, 'http://localhost')
        req.query = Object.fromEntries(parsedUrl.searchParams.entries())

        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Origin', '*')
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
          res.writeHead(200)
          res.end()
          return
        }

        try {
          if (req.method === 'POST' && url.startsWith('/api/send-pilot-invite')) {
            const bodyRaw = await new Promise<string>((resolve, reject) => {
              const chunks: Buffer[] = []
              req.on('data', (chunk: Buffer) => chunks.push(chunk))
              req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
              req.on('error', reject)
            })
            req.body = bodyRaw
            // Stabile file:-URL ohne ?v= – Query kann in Node ESM doppelte Modul-Instanzen erzeugen und
            // import * / Bindings aus pilotInviteShared brechen („… is not a function“).
            const sendInviteUrl = pathToFileURL(path.join(projectRoot, 'api', '_lib', 'handlers', 'send-pilot-invite.js')).href
            const mod = await import(sendInviteUrl)
            await mod.default(req, wrapResForVercelStyleApi(res))
            return
          }
          if (req.method === 'GET' && url.startsWith('/api/validate-pilot-token')) {
            const validateUrl = pathToFileURL(path.join(projectRoot, 'api', '_lib', 'handlers', 'validate-pilot-token.js')).href
            const mod = await import(validateUrl)
            await mod.default(req, wrapResForVercelStyleApi(res))
            return
          }
        } catch (e: any) {
          console.error('dev-pilot-invite:', e)
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: (e?.message || 'Fehler').substring(0, 200) }))
          return
        }
        next()
      })
    },
  }
}

/** Lokal: POST /api/create-checkout wie auf Vercel (Stripe Test-Key aus .env). */
const devCreateCheckoutMiddleware = () => {
  return {
    name: 'dev-create-checkout-middleware',
    configureServer(server: any) {
      server.middlewares.use('/api/create-checkout', async (req: any, res: any, _next: any) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        if (req.method === 'OPTIONS') {
          res.writeHead(200)
          res.end()
          return
        }
        if (req.method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Nur POST erlaubt' }))
          return
        }
        const bodyRaw = await new Promise<string>((resolve, reject) => {
          const chunks: Buffer[] = []
          req.on('data', (chunk: Buffer) => chunks.push(chunk))
          req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
          req.on('error', reject)
        })
        let body: Record<string, unknown>
        try {
          body = JSON.parse(bodyRaw || '{}') as Record<string, unknown>
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Ungültiger JSON-Body' }))
          return
        }
        const lt = typeof body.licenceType === 'string' ? body.licenceType.trim() : ''
        const email = typeof body.email === 'string' ? body.email.trim() : ''
        const name = typeof body.name === 'string' ? body.name.trim() : ''
        const licenceOk = [
          'basic',
          'pro',
          'proplus',
          'propplus',
          'familie_monat',
          'familie_jahr',
        ].includes(lt)
        if (!licenceOk || !email || !name) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(
            JSON.stringify({
              error: 'Fehlende Angaben',
              hint: 'Lizenztyp, E-Mail und Name sind Pflicht.',
            }),
          )
          return
        }
        const host = req.headers.host || 'localhost:5177'
        const proto = (req.headers['x-forwarded-proto'] as string) || 'http'
        const baseUrl = `${proto}://${host}`.replace(/\/$/, '')
        const projectRoot = path.resolve(__dirname)
        const envFile = loadEnvFromFile(projectRoot)
        const secret = (process.env.STRIPE_SECRET_KEY || envFile.STRIPE_SECRET_KEY || '').trim()
        /** Ohne Key kein Checkout-URL – Mustervorschau ersetzt keinen echten Zahlungslauf. */
        if (!secret) {
          res.writeHead(503, { 'Content-Type': 'application/json' })
          res.end(
            JSON.stringify({
              error: 'Stripe lokal nicht konfiguriert',
              hint:
                'Funktionstest Stripe: Ob Checkout, Webhook und Datenbank wirklich funktionieren, siehst du nur nach einer echten Stripe-Checkout-Session (Testkarte auf der Stripe-Seite) und Erfolgsseite mit session_id. Dafür: STRIPE_SECRET_KEY=sk_test_… in .env (Projektroot), Dev-Server neu starten – oder dieselbe Lizenz-Seite auf k2-galerie.vercel.app öffnen und dort bezahlen. Die Mustervorschau zeigt nur das Layout; sie beweist nicht, dass die Zahlung klappt.',
            }),
          )
          return
        }
        try {
          const sharedPath = path.join(projectRoot, 'api', '_lib', 'createCheckoutShared.js')
          const mod = await import(pathToFileURL(sharedPath).href)
          const { url } = await mod.createStripeCheckoutSession({
            licenceType: lt,
            email,
            name,
            focusDirection: body.focusDirection,
            empfehlerId: body.empfehlerId,
            productLine: body.productLine,
            secretKey: secret,
            baseUrl,
          })
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ url }))
        } catch (err: any) {
          if (err?.code === 'VK2_CHECKOUT_DISABLED') {
            res.writeHead(503, { 'Content-Type': 'application/json' })
            res.end(
              JSON.stringify({
                error: 'Derzeit nicht möglich',
                hint:
                  err?.message ||
                  'Die Online-Anmeldung zur Vereinslizenz VK2 über Stripe ist derzeit nicht möglich.',
              }),
            )
            return
          }
          if (err?.code === 'VALIDATION') {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(
              JSON.stringify({
                error: 'Fehlende Angaben',
                hint:
                  'licenceType (basic|pro|proplus|propplus|familie_monat|familie_jahr), email und name sind Pflicht.',
              }),
            )
            return
          }
          console.error('dev-create-checkout:', err)
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(
            JSON.stringify({
              error: 'Checkout konnte nicht erstellt werden',
              hint: (err?.message || '').substring(0, 150),
            }),
          )
        }
      })
    },
  }
}

/**
 * Optional: GET /api/get-licence-by-session an Production weiterreichen (nach Test-Zahlung),
 * wenn Webhook nur Vercel erreicht. .env: STRIPE_PROXY_GET_LICENCE_ORIGIN=https://k2-galerie.vercel.app
 */
const devProxyGetLicenceBySessionMiddleware = () => {
  return {
    name: 'dev-proxy-get-licence-by-session',
    configureServer(server: any) {
      server.middlewares.use('/api/get-licence-by-session', async (req: any, res: any, next: any) => {
        const projectRoot = path.resolve(__dirname)
        const envFile = loadEnvFromFile(projectRoot)
        const origin = (
          process.env.STRIPE_PROXY_GET_LICENCE_ORIGIN ||
          envFile.STRIPE_PROXY_GET_LICENCE_ORIGIN ||
          ''
        )
          .trim()
          .replace(/\/$/, '')
        if (!origin || req.method !== 'GET') {
          next()
          return
        }
        try {
          const target = `${origin}${req.url || ''}`
          const r = await fetch(target, { headers: { Accept: 'application/json' } })
          const text = await r.text()
          const ct = r.headers.get('content-type') || 'application/json; charset=utf-8'
          res.writeHead(r.status, { 'Content-Type': ct })
          res.end(text)
        } catch (e: any) {
          res.writeHead(502, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Proxy fehlgeschlagen', hint: e?.message || '' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(), // fastRefresh: false war in dieser Vite-Version nicht typisiert – Build braucht gültige Optionen
    checkDuplicateExportsPlugin(), // PRÜFT DOPPELTE EXPORTS BEVOR BUILD STARTET
    writeGalleryDataPlugin(), 
    writeGalleryDataMiddleware(),
    writeBackupMiddleware(), // Backup-Upload Unterstützung
    antonioStandMiddleware(), // Ristorante Antonio gemeinsamer Admin-Stand
    vercelStatusMiddleware(), // Vercel Status Check
    devProxyGetLicenceBySessionMiddleware(), // optional: Erfolgsseite → Vercel-API
    devPilotInviteMiddleware(), // Testpilot-Einladung (PILOT_INVITE_SECRET in .env)
    devCreateCheckoutMiddleware(), // Stripe Checkout lokal (nur Dev-Server)
  ],
  base: '/',
  server: {
    port: 5177,
    host: '0.0.0.0', // Erlaubt Zugriff von ALLEN Netzwerk-Interfaces (localhost + Netzwerk)
    strictPort: false, // Falls Port belegt, automatisch nächsten Port verwenden
    headers: {
      // Cache-Control für Dev-Server: Kein Caching von JavaScript/TypeScript Dateien
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    },
    hmr: {
      // DEAKTIVIERT: HMR verursacht ständige Reloads und instabile Kommunikation
      overlay: false, // Keine Fehler-Overlays die Reloads auslösen
      clientPort: 5177,
      // KRITISCH: Deaktiviere automatische Reloads komplett
      protocol: 'ws',
      host: 'localhost'
    },
    watch: {
      // Reduziere Watch-Aktivität um Reloads zu vermeiden
      usePolling: false,
      interval: 5000, // Sehr langes Interval (5 Sekunden) um Reloads zu vermeiden
      // Ignoriere bestimmte Dateien die Reloads auslösen könnten
      ignored: ['**/node_modules/**', '**/.git/**', '**/dist/**', '**/public/gallery-data.json', '**/data/ristorante-antonio/**']
    },
    // Verhindere automatische Reloads bei Datei-Änderungen
    fs: {
      strict: false,
      allow: ['..']
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 600, // Erhöhe Limit auf 600 KB (war 500 KB)
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  preview: {
    port: 4173,
    host: true,
  },
  // KRITISCH: Deaktiviere alle automatischen Reloads für stabile Kommunikation
  optimizeDeps: {
    // Verhindere automatische Neubuilds die Reloads auslösen
    force: false,
    // Keine automatische Neubewertung von Dependencies
    holdUntilCrawlEnd: true,
  },
  // Deaktiviere File-Watching das Reloads auslöst
  clearScreen: false,
})
