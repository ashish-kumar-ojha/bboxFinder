export interface Policy {
  slug: string
  title: string
  summary: string
  sections: [string, string][]
  resources?: [string, string][]
}

export const policies: Policy[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    summary: 'How GeoDock handles your files, saved maps, searches and shared locations.',
    sections: [
      [
        'Files and coordinates',
        'You can use GeoDock without an account. The browser reads files you select for conversion or plotting. GeoDock processes those files and calculates geometry on your device. Loading a map around your data can still reveal the approximate area to a map provider.',
      ],
      [
        'Maps and place search',
        'Place searches send your query to the configured geocoder, which defaults to OpenStreetMap’s Nominatim. Map services receive requests for tiles, styles and fonts. Tile requests identify the area and zoom level you view. Avoid searching for confidential addresses.',
      ],
      [
        'Hosting and fonts',
        'The website host and services such as Google Fonts receive ordinary connection information, including your IP address, browser details and the requested resource. Each provider manages its own logs and retention. See Map credits for the services used by the map.',
      ],
      [
        'Earlier saved projects',
        'Earlier versions stored local projects in this browser. An earlier share link embeds the project name and study areas in the link itself. Anyone with the full link can read the data. Links may remain in browser history and messages. Deleting a local project cannot revoke copies already shared.',
      ],
      [
        'Your choices',
        'Clearing site data in your browser deletes earlier saved projects. Delete downloaded files separately. Feedback sent using our form is delivered to our support inbox and can be submitted without an email address. We use the request IP to rate-limit submissions. If you email us, your address, message and attachments are available to us to handle your request. Contact us about access, correction or deletion of information you sent. We cannot retrieve projects stored only on your device.',
      ],
    ],
    resources: [
      ['OpenStreetMap Foundation privacy policy', 'https://osmfoundation.org/wiki/Privacy_Policy'],
      ['Google Fonts privacy information', 'https://developers.google.com/fonts/faq/privacy'],
      ['Esri privacy statement', 'https://www.esri.com/en-us/privacy/privacy-statements/privacy-statement'],
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of Use',
    summary: 'Guidelines for using GeoDock and working with map data responsibly.',
    sections: [
      [
        'Using the service',
        'By using GeoDock you agree to these terms. Use the tools lawfully and respect the access rules of map and search providers. Do not disrupt the service, bypass limits or use its interactive search for bulk requests.',
      ],
      [
        'Your data',
        'You keep your rights to the data you bring to GeoDock. Only use files and locations you have permission to process and share. Check for sensitive coordinates and personal information before sharing a link or export.',
      ],
      [
        'Accuracy and exports',
        'Map imagery can be outdated. Drawn boundaries and measurements are estimates. Verify coordinate order, projection, units and retained attributes before relying on a result. Keep a copy of your original files. Use authoritative sources for surveying, legal boundaries, navigation and safety decisions.',
      ],
      [
        'Third-party material',
        'Map data, imagery and fonts have separate licenses. Keep required attribution when sharing maps or screenshots. Review the provider’s terms before redistributing its content.',
      ],
      [
        'Availability and changes',
        'Features and external services may change or become unavailable. Roadmap examples describe ideas and plans without a guaranteed release date. Changes to these terms will appear here with an updated date. These terms do not limit rights that cannot be excluded by law.',
      ],
    ],
  },
  {
    slug: 'cookies',
    title: 'Cookies & Storage',
    summary: 'What GeoDock remembers on this device and how to clear it.',
    sections: [
      [
        'Cookies and local storage',
        'GeoDock does not set advertising or analytics cookies. It uses browser local storage for preferences. Local storage stays in your browser and is not automatically sent with web requests.',
      ],
      [
        'What stays on this device',
        'Settings can include your theme, basemap, home view, sidebar preferences and dismissed tips. Previously saved projects include names and geometry. These items generally remain until removed or cleared by you or your browser. Private browsing may discard them when the session ends.',
      ],
      [
        'How to clear stored data',
        'Open your browser’s privacy or site settings, find geodock.in and clear its site data. This resets preferences and can permanently remove local projects. Blocking storage may prevent preferences from being saved.',
      ],
      [
        'Other services',
        'Your browser may cache map tiles, fonts and page assets. Third-party providers may handle cookies and requests under their own policies. You can manage third-party cookies separately in browser settings.',
      ],
    ],
  },
  {
    slug: 'credits',
    title: 'Map credits',
    summary: 'Data sources, imagery and licenses for the maps you see in GeoDock.',
    sections: [
      [
        'OpenStreetMap and search',
        'Map data © OpenStreetMap contributors, available under the Open Database License. The default place search uses Nominatim. OpenFreeMap supplies vector basemaps.',
      ],
      [
        'Terrain and imagery',
        'OpenTopoMap uses OpenStreetMap and SRTM data, with map style © OpenTopoMap under CC BY-SA. Esri supplies imagery and preview tiles. Imagery sources include Esri, Maxar, Earthstar Geographics and the GIS User Community. Check the selected layer for applicable credits.',
      ],
      [
        'Rendering and reuse',
        'GeoDock uses MapLibre GL JS to render maps. Preserve visible credits when publishing a map. Permission to view a layer does not automatically grant permission to redistribute its tiles or imagery. Website illustrations are examples and do not represent surveyed locations.',
      ],
    ],
    resources: [
      ['OpenStreetMap copyright and licensing', 'https://www.openstreetmap.org/copyright'],
      ['Nominatim usage policy', 'https://operations.osmfoundation.org/policies/nominatim/'],
      ['OpenFreeMap', 'https://openfreemap.org/'],
      ['OpenTopoMap', 'https://opentopomap.org/about'],
      ['Esri terms of use', 'https://www.esri.com/en-us/legal/terms/full-master-agreement'],
      ['MapLibre', 'https://maplibre.org/'],
    ],
  },
  {
    slug: 'accessibility',
    title: 'Accessibility',
    summary: 'Ways to navigate GeoDock, adjust the display and report barriers.',
    sections: [
      [
        'Navigation',
        'Use Tab and Shift + Tab to move between links and buttons. The first link on the homepage skips to the main content. Press Enter to follow a link, or Enter or Space to activate a button.',
      ],
      [
        'Display and movement',
        'Switch between light and dark themes in the header. The website responds to your device’s reduced motion setting. Use browser zoom to enlarge text.',
      ],
      [
        'Map interactions',
        'Some drawing and inspection tasks depend on a pointer or visual map. If you know the coordinates, paste bounds in the workspace instead of drawing a rectangle. The website also offers text instructions alongside illustrations.',
      ],
      [
        'Report a barrier',
        'Tell us the page, task and what stopped you. Include your browser and assistive technology if useful. You can request an alternative format without sending a private project or location.',
      ],
    ],
  },
  {
    slug: 'contact',
    title: 'Contact',
    summary: 'Get help with a map, report a problem or ask about your data.',
    sections: [
      [
        'Product support',
        'Tell us which tool you used, what you expected and what happened. Include your browser, device and file format. A small example with fictional coordinates is usually enough.',
      ],
      [
        'Privacy and accessibility',
        'Use “Privacy” or “Accessibility” in your email subject so we can identify your request. Please leave out private locations, share links, credentials and confidential files.',
      ],
      [
        'Map corrections',
        'If a street, address or image is wrong, include the basemap name. GeoDock displays data from independent providers. Corrections to the underlying map may need to go to that provider.',
      ],
    ],
  },
]
