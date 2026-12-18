// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';

/**
 * Dokumentation von Kisuno.
 *
 * Ausgabe geht nach ../docs, also website/docs. Die Website selbst ist eine
 * reine Sammlung statischer Dateien ohne Build-Schritt und wird per Vercel-CLI
 * hochgeladen. Damit das zusammenpasst, erzeugt dieses Projekt ebenfalls nur
 * statische Dateien und legt sie direkt an der richtigen Stelle im Website-Baum ab.
 *
 * trailingSlash 'never' passt zu "trailingSlash": false in website/vercel.json:
 * Astro schreibt interne Links ohne Schrägstrich am Ende, Vercel liefert dafür
 * die index.html aus dem Ordner aus. Ohne diese Einstellung würde jeder interne
 * Klick eine Weiterleitung auslösen.
 */
export default defineConfig({
  site: 'https://kisuno.ai',
  base: '/docs',
  outDir: '../docs',
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: [
    // Eigene Sitemap unter /docs/sitemap-index.xml. Die Haupt-sitemap.xml der
    // Website entsteht getrennt davon in scripts/build-i18n.mjs; beide sind in
    // robots.txt eingetragen.
    sitemap({
      i18n: {
        defaultLocale: 'de',
        locales: { de: 'de-CH', en: 'en', fr: 'fr', it: 'it', es: 'es' },
      },
    }),
    starlight({
      title: 'Kisuno',
      description:
        'Dokumentation von Kisuno: Installation, Betrieb, Administration und eigene Konnektoren.',
      tagline: 'Dokumentation',
      logo: {
        light: './src/assets/logo-light.svg',
        dark: './src/assets/logo-dark.svg',
      },
      favicon: '/favicon.ico',
      customCss: ['./src/styles/kisuno.css'],
      expressiveCode: {
        // Lange Befehlszeilen umbrechen statt waagrecht scrollen. Eine Zeile,
        // die man erst scrollen muss, wird beim Kopieren gern halbiert.
        defaultProps: { wrap: true },
        styleOverrides: { borderRadius: '12px' },
      },
      lastUpdated: false,
      pagination: true,
      credits: false,
      // Sobald das Repository öffentlich ist, hier eintragen. Bis dahin
      // bewusst weggelassen, damit kein Link ins Leere zeigt.
      // editLink: { baseUrl: 'https://github.com/<org>/<repo>/edit/main/website/docs-src/' },
      // social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/<org>/<repo>' }],
      defaultLocale: 'root',
      locales: {
        root: { label: 'Deutsch', lang: 'de-CH' },
        en: { label: 'English', lang: 'en' },
        fr: { label: 'Français', lang: 'fr' },
        it: { label: 'Italiano', lang: 'it' },
        es: { label: 'Español', lang: 'es' },
      },
      // Starlights Kopfbereich bleibt erhalten und erhält strukturierte Daten.
      // Die Wortmarke ergänzt den bestehenden Namen um ein hochgestelltes AI;
      // Logo, Schrift, Farben und Abstände bleiben im Starlight-Design.
      components: {
        Head: './src/components/Head.astro',
        SiteTitle: './src/components/SiteTitle.astro',
      },
      head: [
        {
          tag: 'meta',
          // Vorschaukarte der Website (scripts/build-og.mjs). Starlight setzt hier
          // eine fuer alle Sprachen; nach einem Neubau von docs/ verteilt
          // "node scripts/build-og.mjs --seiten" die Karte je Sprache samt Massen,
          // Alternativtext und Twitter-Bild.
          attrs: { property: 'og:image', content: 'https://kisuno.ai/og/kisuno-vorschau-de.jpg' },
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:card', content: 'summary_large_image' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preload', href: '/fonts/inter-400-latin.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
        },
      ],
      sidebar: [
        {
          label: 'Erste Schritte',
          translations: {
            en: 'Getting started',
            fr: 'Premiers pas',
            it: 'Primi passi',
            es: 'Primeros pasos',
          },
          items: [{ autogenerate: { directory: 'erste-schritte' } }],
        },
        {
          label: 'Installation und Betrieb',
          translations: {
            en: 'Install and operate',
            fr: 'Installation et exploitation',
            it: 'Installazione ed esercizio',
            es: 'Instalación y operación',
          },
          items: [{ autogenerate: { directory: 'betrieb' } }],
        },
        {
          label: 'Für Mitarbeitende',
          translations: {
            en: 'For your team',
            fr: 'Pour vos équipes',
            it: 'Per il personale',
            es: 'Para su equipo',
          },
          items: [{ autogenerate: { directory: 'funktionen' } }],
        },
        {
          label: 'Administration',
          translations: {
            en: 'Administration',
            fr: 'Administration',
            it: 'Amministrazione',
            es: 'Administración',
          },
          items: [{ autogenerate: { directory: 'administration' } }],
        },
        {
          label: 'Konnektoren und MCP',
          translations: {
            en: 'Connectors and MCP',
            fr: 'Connecteurs et MCP',
            it: 'Connettori e MCP',
            es: 'Conectores y MCP',
          },
          items: [{ autogenerate: { directory: 'konnektoren' } }],
        },
        {
          label: 'Referenz',
          translations: {
            en: 'Reference',
            fr: 'Référence',
            it: 'Riferimento',
            es: 'Referencia',
          },
          items: [{ autogenerate: { directory: 'referenz' } }],
        },
      ],
    }),
  ],
});
