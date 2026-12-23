function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('JMB Printing')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function order(f) {
  const files = [1, 2, 3, 4, 5].map(i => f['file' + i])
    .filter(b => b && b.getBytes && b.getBytes().length > 0);
  const size = files.reduce((n, b) => n + b.getBytes().length, 0);
  if (size > 10 * 1024 * 1024) throw new Error('Sobra sa 10 MB ang file.');
  if (!f.Pangalan || !f.Contact) throw new Error('Butangi ug pangalan ug contact.');

  // Pribado nga folder sa imong Drive
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('FOLDER');
  if (!id) {
    id = DriveApp.createFolder('JMB Orders').getId();
    props.setProperty('FOLDER', id);
  }
  const stamp = Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd HH.mm');
  const folder = DriveApp.getFolderById(id).createFolder(stamp + ' - ' + String(f.Pangalan).slice(0, 60));

  const info = ['Serbisyo', 'Pangalan', 'Contact', 'Page', 'Kopya', 'Papel', 'Kolor', 'Instruction']
    .map(k => k + ': ' + (f[k] || '')).join('\n');
  folder.createFile('order.txt', info);
  files.forEach(b => folder.createFile(b));

  MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
    'Bag-ong order sa JMB', info + '\n\nFiles: ' + folder.getUrl());
}
