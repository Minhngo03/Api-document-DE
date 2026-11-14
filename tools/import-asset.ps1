$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('C:\Users\Admin\Downloads\Tài liệu API & Webhook.docx')
try {
  $reader = [System.IO.StreamReader]::new($zip.GetEntry('word/document.xml').Open())
  try { [xml]$doc = $reader.ReadToEnd() } finally { $reader.Dispose() }
} finally { $zip.Dispose() }
$ns = [System.Xml.XmlNamespaceManager]::new($doc.NameTable)
$ns.AddNamespace('w','http://schemas.openxmlformats.org/wordprocessingml/2006/main')
function Read-Text($node) { return (($node.SelectNodes('.//w:t',$ns) | ForEach-Object { $_.InnerText }) -join '').Trim() }
$names = @('Create Asset','Dispose Asset','Transfer','Assign to employee','Return from employee','Move Location','Repair','Repair Complete','Get Transactions','Get Request','Get Assets','Get Audits','Get Work Orders','Get Parts/Inventory (Stocks)','Get Locations','Get Request Purpose','Get Statuses','Get Tags','Get Types','Get Vendors','Get Custom Actions','Get Transaction By Ids')
$records = [System.Collections.Generic.List[object]]::new()
$current = $null
foreach ($node in $doc.SelectSingleNode('//w:body',$ns).ChildNodes) {
  $text = Read-Text $node
  if ($node.LocalName -eq 'p') {
    if ($names -contains $text) {
      $current = [ordered]@{id=('asset-'+($records.Count+1));name=$text;kind=$(if($text.StartsWith('Get ')){'api'}else{'webhook'});url='';params=@()}
      $records.Add($current)
    }
    if ($current -and $text -match 'https://asset\.basevn\.tech/extapi/[^\s]+') { $current.url=$Matches[0] }
  } elseif ($node.LocalName -eq 'tbl' -and $current) {
    foreach ($row in $node.SelectNodes('./w:tr',$ns)) {
      $cells = @($row.SelectNodes('./w:tc',$ns) | ForEach-Object { Read-Text $_ })
      if ($cells.Count -ge 5 -and $cells[0] -notin @('Final key','Param','')) {
        $description=$cells[4]
        if ($cells[0] -eq 'access_token') { $description='Token của ứng dụng Asset, dùng biến {{asset_access_token}}.' }
        $description=$description -replace '79-[A-Za-z0-9_-]{30,}','{{asset_access_token}}'
        $current.params += [ordered]@{name=$cells[0];type=$cells[1];length=$cells[2];required=$(if($cells[3] -eq 'yes'){'Bắt buộc'}elseif($cells[3]){'Không rõ trong tài liệu'}else{'Không đánh dấu bắt buộc'});description=$description}
      }
    }
  }
}
$out=[ordered]@{name='Asset';source='Tài liệu API & Webhook.docx';requests=@($records.ToArray())}
$assetProjectRoot = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
[System.IO.File]::WriteAllText((Join-Path $assetProjectRoot 'dist\asset.json'),($out | ConvertTo-Json -Depth 10),[System.Text.UTF8Encoding]::new($false))
Write-Output ('Asset entries: '+$records.Count+'; API: '+@($records | Where-Object kind -eq 'api').Count+'; Webhook: '+@($records | Where-Object kind -eq 'webhook').Count)
