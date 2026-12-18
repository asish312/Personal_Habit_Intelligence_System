/** Single owner-only pilot entry point. */
function doGet() {
  const props = owner_();
  if (props.getProperty('STAGING_ONLY') !== 'TRUE') throw Error('This build is staging-only.');
  const output = HtmlService.createHtmlOutputFromFile('Index');
  output.setContent(
    output.getContent().replace('data-links=""', () => 'data-links="' + worldLinks_() + '"')
  );
  return output
    .setTitle('YUTORI — A universe that grows with you.')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
