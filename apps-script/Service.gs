/** Single owner-only pilot entry point. */
function doGet() {
  const props = owner_();
  if (props.getProperty('STAGING_ONLY') !== 'TRUE') throw Error('This build is staging-only.');
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('YUTORI — Make room for life.')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
