$content = Get-Content h:\Projetos\agendamentos_5bprv\agenda.html -Raw
if ($content -match 'class="logo-pmesp" src="([^"]+)"') {
    $matches[1] | Out-File pmesp_b64.txt -NoNewline
}
if ($content -match 'class="logo-rod" src="([^"]+)"') {
    $matches[1] | Out-File rod_b64.txt -NoNewline
}
