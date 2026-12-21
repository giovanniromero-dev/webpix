# WebPix

MVP de optimización de imágenes por lotes para preparar fotos de producto. Funciona en el navegador; el servidor únicamente entrega archivos estáticos. No utiliza modelos de deep learning ni incluye cuentas, pagos o analítica.

## Ejecutar localmente

Desde esta carpeta, ejecutar `python -m http.server 8000 --bind 127.0.0.1` y abrir `http://127.0.0.1:8000/` para ingl?s o `http://127.0.0.1:8000/es/` para espa?ol. El selector de idioma navega entre ambas p?ginas y reinicia el lote actual. Chrome, Edge y Firefox actuales son los navegadores previstos.

Se admiten hasta 40 archivos JPG, PNG o WebP de hasta 20 MB cada uno y 40 megapíxeles por imagen. Se procesan secuencialmente y la descarga contiene archivos WebP o JPEG dentro de un ZIP. Se elimina la mayoría de metadatos; transparencia pasa a blanco en JPEG y las animaciones no se conservan. La compresión no siempre reduce el tamaño. No usar como copia de seguridad; conservar originales.

Las fuentes se cargan desde Google Fonts si hay conexión; existe una fuente de reserva. Las imágenes seleccionadas se procesan con Canvas y no se envían a ningún servidor. El uso de memoria y tiempo depende del dispositivo.

## Hipótesis y límites comerciales

Público inicial: personas que preparan fotografías de producto para catálogos y tiendas. Hipótesis: un flujo por lotes, privado y sencillo les ahorra trabajo; no hay evidencia aún de uso repetido ni disposición a pagar. Hay alternativas gratuitas y comerciales. La propuesta pagada potencial (presets, integración de catálogos o flujos de equipo) no está implementada y debe validarse antes de construirla o cobrar.

Investigación 21-12-2026: TinyPNG ofrece un plan web gratuito y planes de pago (https://tinypng.com/pricing/web); Squoosh declara procesar imágenes localmente (https://squoosh.app/). Son alternativas, no prueba de compras ni oportunidad sin competencia. Google Ads se abrió, pero una capa de la interfaz impidió consultar volúmenes; no se atribuyen cifras de búsquedas a este proyecto. La visibilidad orgánica y capacidad de adquisición tampoco están validadas.

Experimento propuesto, sin gasto publicitario: observar durante dos semanas sesiones voluntarias y peticiones concretas de quienes preparan catálogos; continuar únicamente si al menos tres usuarios distintos completan un lote, vuelven a usarlo y expresan interés concreto en una función por la que pagarían. Es un criterio operativo propuesto, no un pronóstico. Publicación y contacto requieren autorización separada.

## Antes de publicar

Revisar accesibilidad y navegadores, límites de memoria con archivos reales, políticas de privacidad y contacto, cabeceras, analítica consentida si se añade, disponibilidad de nombre y diseño. Verificar los recursos y configuración reales del VPS antes de publicar; no se necesita backend ni procesamiento de imágenes en el VPS. No se ha configurado dominio, publicidad ni cobros.
