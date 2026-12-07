export const WELCOME_TITLE = 'Welcome to Notex'
export const OLD_WELCOME = '<h1>Welcome to Notex</h1><p>Write, format and organise your documents. Everything is saved on this device.</p>'
const UL = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>'
const OL = a => '<ol>' + a.map(x => '<li>' + x + '</li>').join('') + '</ol>'
const CK = t => '<div class="ck"><input type="checkbox">&nbsp;' + t + '</div>'
export const WELCOME_HTML = [
  '<h1>Welcome to Notex</h1>',
  '<p><b>Write. Organise. Export.</b> A fast, private notes app that keeps working even without internet.</p>',
  '<hr>',
  '<h2>Welcome message</h2>',
  '<p>Hello, and thank you for choosing Notex! This page is your quick tour. Read it once, try the little checklist near the bottom, then edit it, copy it or delete it whenever you like. Your documents are yours, and they stay on your device.</p>',
  '<h2>Introduction</h2>',
  '<p>Notex is a lightweight document editor built for the phone. It gives you the tools you need to take notes, draft letters, plan projects and keep lists, without accounts, sign-ups or clutter. Open the app, tap the plus button and start typing. Everything is saved automatically as you write.</p>',
  '<p>Because Notex is a Progressive Web App, you can install it on your home screen and use it like any other app, including when you are offline.</p>',
  '<h2>Highlights</h2>',
  UL([
    '<b>Private by design</b> - your documents are stored on this device only.',
    '<b>Works offline</b> - create, edit, search and export with no connection.',
    '<b>Autosave</b> - never lose your work, changes are saved as you type.',
    '<b>Import and export</b> - open files from other apps and save in 12 formats.',
    '<b>Clean and fast</b> - a calm monochrome design with a dark theme.',
    '<b>Personal</b> - choose accent color, text size, editor font and animations.'
  ]),
  '<h2>Features</h2>',
  '<h3>Writing and formatting</h3>',
  UL([
    'Bold, italic, underline and strikethrough.',
    'Text color and highlight color.',
    'Headings, bullet lists, numbered lists and checklists.',
    'Alignment, tables, dividers and a one-tap date stamp.',
    'Undo and redo, find and replace, comments and suggest mode.',
    'Document outline, word count, reading time and page setup.'
  ]),
  '<h3>Organising</h3>',
  UL([
    'Search all documents from the top bar.',
    'Star important documents and open them from Starred.',
    'Rename, copy or delete from the three-dot menu on each card.',
    'Long press a card to select several documents at once.',
    'Deleted documents wait in the Bin until you restore them or delete them forever.',
    'Grid or list view, and sorting by date opened.',
    'Templates for meeting notes, project plans and letters.'
  ]),
  '<h3>Import and export</h3>',
  UL([
    'Import from PDF, DOCX, DOC, WPS, TXT, MD, HTML, XML, CSV, OTS and ZIP.',
    'Export to PDF, DOCX, DOC, WPS, TXT, MD, Markdown, HTML, XML, OTS, CSV or one ZIP with everything.',
    'Share a document as text or send it by email.'
  ]),
  '<h3>Offline and privacy</h3>',
  UL([
    'Install Notex from the menu or from Settings.',
    'A small cloud icon and a banner tell you when you go offline or come back online.',
    'When an update is ready, tap Reload to get the newest version.'
  ]),
  '<h2>About</h2>',
  '<p>Notex is a simple, dependable place for your words. It is designed to feel familiar, respond instantly and stay out of your way. Your documents never leave your device unless you choose to share or export them.</p>',
  '<h2>Developer information</h2>',
  '<p>Questions, ideas or bug reports are always welcome.</p>',
  UL(['Contact: <b>custodiojessrell07@gmail.com</b>']),
  '<h2>Company</h2>',
  '<p>Notex is a product of <b>ZYNQUI</b>.</p>',
  '<h2>How to use</h2>',
  OL([
    'Tap the plus button on the home screen, then choose <b>New document</b> or <b>Choose template</b>.',
    'Type your title at the top and start writing. The toolbar at the bottom has all the formatting tools.',
    'Tap the check mark at the top left to save and go back. Autosave also keeps you safe.',
    'Use the search bar on the home screen to find any document quickly.',
    'Open the menu (three lines) for Recent, Starred, Offline, Bin, Activity and Settings.',
    'Open Settings to change theme, accent color, text size, editor font, haptics and animations.'
  ]),
  '<h3>Try it now</h3>',
  CK('Tap the star on this document from its three-dot menu'),
  CK('Select some text and make it bold'),
  CK('Open Settings and pick your favorite accent color'),
  '<h2>How to export</h2>',
  OL([
    'Open the document you want to export.',
    'Tap the three-dot menu at the top right.',
    'Choose <b>Share and export</b>, then <b>Download as</b>.',
    'Pick a format such as PDF, DOCX, TXT or Markdown and wait for the progress to finish.',
    'The file is saved to your device. Choose <b>All formats (ZIP)</b> to get every format at once.'
  ]),
  '<h2>How to import</h2>',
  OL([
    'On the home screen tap the plus button.',
    'Tap <b>Import file</b> and choose a file from your device.',
    'Notex converts it into a new document that you can edit and export again in any format.'
  ]),
  '<hr>',
  '<p>Enjoy writing with Notex!</p>'
].join('')
