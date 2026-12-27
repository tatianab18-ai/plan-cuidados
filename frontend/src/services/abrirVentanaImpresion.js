function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function abrirVentanaImpresion({
                                          htmlHoja,
                                          titulo = 'Plan de cuidados - Impresión',
                                          autoPrint = true,
                                      }) {
    if (!htmlHoja) return false;

    const ventana = window.open('', '_blank');
    if (!ventana) return false;

    const estilosExternos = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
        .map((link) => `<link rel="stylesheet" href="${escaparHtml(link.href)}" />`)
        .join('\n');

    const estilosInline = Array.from(document.querySelectorAll('style'))
        .map((style) => `<style>${style.innerHTML}</style>`)
        .join('\n');

    const htmlDocumento = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escaparHtml(titulo)}</title>
    ${estilosExternos}
    ${estilosInline}
    <style>
      @page {
        size: letter landscape;
        margin: 8mm;
      }
      html, body {
        margin: 0;
        padding: 0;
        background: #f1f5f9;
        color: #1e293b;
        font-family: 'Segoe UI', Arial, sans-serif;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .barra-impresion {
        max-width: 1150px;
        margin: 16px auto 12px;
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        padding: 0 16px;
      }
      .barra-impresion button {
        border: 0;
        border-radius: 8px;
        padding: 8px 18px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .btn-imprimir {
        background: #0F3D73;
        color: #ffffff;
      }
      .btn-cerrar {
        background: #e2e8f0;
        color: #334155;
      }
      .contenedor-hoja {
        max-width: 1150px;
        margin: 0 auto 24px;
        background: #ffffff;
        padding: 20px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
      }
      @media print {
        html, body {
          background: #ffffff;
        }
        .no-print, .barra-impresion {
          display: none !important;
        }
        .contenedor-hoja {
          max-width: none;
          margin: 0;
          padding: 0;
          box-shadow: none;
        }
        
        [data-hoja-impresion="true"] {
        font-size: 20px;
        zoom: 1.06; /* Opcional: revisa en vista previa que no corte columnas */
        }
      }
    </style>
  </head>
  <body>
    <div class="barra-impresion">
      <button type="button" class="btn-imprimir" onclick="window.print()">
        Imprimir / Guardar PDF
      </button>
      <button type="button" class="btn-cerrar" onclick="window.close()">
        Cerrar pestaña
      </button>
    </div>
    <div class="contenedor-hoja">
      ${htmlHoja}
    </div>
    ${
        autoPrint
            ? `<script>
        window.addEventListener('load', () => {
          setTimeout(() => {
            window.focus();
            window.print();
          }, 300);
        });
      </script>`
            : ''
    }
  </body>
</html>`;

    ventana.document.open();
    ventana.document.write(htmlDocumento);
    ventana.document.close();
    ventana.focus();
    return true;
}