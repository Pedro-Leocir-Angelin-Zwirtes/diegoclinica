# Eternize Odontologia — site (landing page)

Página única em HTML, CSS e JavaScript puros, sem dependências. Abra o `index.html` no navegador.

```
index.html             estrutura e conteúdo
assets/css/style.css   design system (cores, tipografia, componentes, responsivo)
assets/js/main.js      interações + CONFIG (WhatsApp)
assets/img/            foto do Dr. Diego, avatar e favicon
preview/               capturas de tela (pode apagar)
```

## Antes de publicar: substituir os dados de exemplo

| O quê | Onde |
|---|---|
| Número do WhatsApp (todos os botões) | `assets/js/main.js` → `CONFIG.whatsapp` |
| Telefone exibido `(54) 90000-0000` | `index.html` (contato e rodapé) |
| Número do CRO `CRO/RS 00000` | `index.html` (hero e rodapé) |
| Endereço e horário | `index.html` → seção `#contato` |
| Mapa | `index.html` → `iframe` do `#contato` (trocar `q=` pelo endereço) |
| Depoimentos (textos de exemplo) | `index.html` → seção `#depoimentos` |
| Texto "Sobre" e lista de tratamentos | `index.html` → `#sobre` e `#tratamentos` |

## Para a versão multipágina

`style.css` e `main.js` já são compartilháveis: novas páginas (ex.: `implantes.html`,
`sobre.html`) podem reutilizar header, footer e componentes (`.section`, `.section-title`,
`.btn`, `.t-card`, `.reveal`). Os links "Saiba mais" dos tratamentos hoje apontam para
o WhatsApp ou âncoras e podem passar a apontar para as páginas próprias.
