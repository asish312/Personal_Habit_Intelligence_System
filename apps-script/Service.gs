/** Owner-only web entry point. The next architecture is explicitly opt-in. */
function doGet() {
  const props = owner_();
  const next = props.getProperty('NEXT_UI_ENABLED') === 'TRUE' &&
    props.getProperty('STAGING_ONLY') === 'TRUE';
  return HtmlService.createHtmlOutputFromFile(next ? 'NextIndex' : 'Index')
    .setTitle('YUTORI — Make room for life.')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
