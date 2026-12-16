import type { Metadata } from "next";
import Link from "next/link";
import DocumentoLegal, { Correo, Externo, type Seccion } from "@/components/DocumentoLegal";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Las reglas para usar StarDex: cuentas, uso permitido, contenido de terceros y responsabilidad.",
};

const secciones: Seccion[] = [
  {
    id: "servicio",
    titulo: "Qué es StarDex",
    contenido: (
      <>
        <p>
          StarDex es un sitio gratuito, creado y operado por <strong>Ulises Camacho Pérez</strong> en Amatlán de los Reyes, Veracruz, México.
          Reúne en una sola página la biografía, los datos, las canciones, las escenas y las jugadas de cantantes, actores, deportistas,
          escritores, científicos y talento nuevo.
        </p>
        <p>
          StarDex no tiene relación con las personas que muestra, ni con sus representantes, y no habla en su nombre. Sus nombres, imágenes y
          marcas pertenecen a sus respectivos titulares.
        </p>
      </>
    ),
  },
  {
    id: "aceptacion",
    titulo: "Aceptación de estos términos",
    contenido: (
      <p>
        Al usar StarDex aceptas estos términos y el <Link href="/privacidad">Aviso de privacidad</Link>. Si no estás de acuerdo, no uses el
        sitio.
      </p>
    ),
  },
  {
    id: "cuenta",
    titulo: "Tu cuenta",
    contenido: (
      <ul>
        <li>No necesitas cuenta para buscar, leer biografías ni escuchar fragmentos.</li>
        <li>
          Para crear una cuenta debes ser mayor de edad o contar con la autorización de tu madre, padre o tutor.
        </li>
        <li>
          Eres responsable de cuidar el acceso a tu correo o a tu cuenta de Google, porque con ellos se entra a StarDex. Si notas un uso que
          no reconoces, escríbenos.
        </li>
        <li>Puedes pedir que se borre tu cuenta cuando quieras, como explica el Aviso de privacidad.</li>
      </ul>
    ),
  },
  {
    id: "uso",
    titulo: "Uso permitido",
    contenido: (
      <>
        <p>Puedes usar StarDex para fines personales e informativos. No está permitido:</p>
        <ul>
          <li>Intentar vulnerar la seguridad del sitio, de sus cuentas o de su base de datos.</li>
          <li>
            Extraer de forma automatizada o masiva el contenido, los datos o la base de datos de StarDex (con robots, scripts o
            “scrapers”), o saltarse los límites de uso que el sitio aplica.
          </li>
          <li>
            Usar el nombre o el logotipo de StarDex, o crear un sitio que se haga pasar por StarDex o pueda confundirse con él.
          </li>
          <li>Hacer consultas automatizadas masivas o cualquier uso que sature el servicio o el de sus proveedores.</li>
          <li>Usar el sitio para actividades ilícitas o para dañar, acosar o suplantar a otras personas.</li>
          <li>Copiar el contenido de terceros que aparece en StarDex en contra de sus licencias.</li>
        </ul>
        <p>Podemos suspender el acceso o cancelar cuentas que incumplan estas reglas.</p>
      </>
    ),
  },
  {
    id: "terceros",
    titulo: "Contenido de terceros y licencias",
    contenido: (
      <>
        <p>La mayor parte de la información viene de fuentes externas, que conservan sus derechos:</p>
        <ul>
          <li>
            <strong>Wikipedia:</strong> los textos de las biografías se adaptan de artículos de Wikipedia bajo la licencia{" "}
            <Externo href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">Creative Commons Atribución-CompartirIgual 4.0</Externo>.
            Cada perfil enlaza al artículo original.
          </li>
          <li>
            <strong>Wikimedia Commons:</strong> las fotos tienen cada una su propia licencia y autoría, que puedes consultar en Commons.
          </li>
          <li>
            <strong>Wikidata</strong> (datos como fechas, equipos y premios) se publica bajo dominio público (CC0). Los datos deportivos
            complementarios vienen de <strong>TheSportsDB</strong>.
          </li>
          <li>
            <strong>Deezer:</strong> los fragmentos de 30 segundos se reproducen desde Deezer, y la música pertenece a sus artistas y
            disqueras.
          </li>
          <li>
            <strong>TMDB:</strong> This product uses the TMDB API but is not endorsed or certified by TMDB.
          </li>
          <li>
            <strong>YouTube:</strong> los videos se muestran con el reproductor oficial de YouTube y siguen siendo de sus autores. Al ver
            videos en StarDex aceptas también los{" "}
            <Externo href="https://www.youtube.com/t/terms">Términos de Servicio de YouTube</Externo>.
          </li>
        </ul>
        <p>
          Si eres titular de derechos y crees que algo en StarDex infringe los tuyos, escríbenos a <Correo /> indicando la página y el
          contenido. Lo revisaremos y, si procede, lo retiraremos.
        </p>
      </>
    ),
  },
  {
    id: "propiedad",
    titulo: "Propiedad de StarDex",
    contenido: (
      <p>
        El diseño y el código de StarDex son obra de Ulises Camacho Pérez. El código fuente se publica bajo la{" "}
        <Externo href="https://github.com/TROPICENIGMA97/StarDex/blob/main/LICENSE">licencia MIT</Externo>. Esa licencia cubre solo el
        código de ese repositorio. El nombre, el logotipo y la recopilación de datos del sitio no forman parte de ella y quedan
        reservados a su autor, con la protección de la Ley Federal del Derecho de Autor.
      </p>
    ),
  },
  {
    id: "exactitud",
    titulo: "Exactitud de la información",
    contenido: (
      <p>
        StarDex reúne la información de forma automática desde las fuentes mencionadas. Puede contener errores, omisiones o datos que no
        estén actualizados. Si encuentras uno, avísanos. No uses StarDex como única fuente para decisiones importantes.
      </p>
    ),
  },
  {
    id: "disponibilidad",
    titulo: "Disponibilidad y cambios",
    contenido: (
      <p>
        StarDex se ofrece gratis y “tal como está”. Podemos cambiar, pausar o retirar funciones, y algunas dependen de servicios externos que
        pueden dejar de funcionar. Procuraremos avisar en el sitio los cambios importantes.
      </p>
    ),
  },
  {
    id: "responsabilidad",
    titulo: "Responsabilidad",
    contenido: (
      <p>
        En la medida en que la ley lo permita, StarDex no responde por daños derivados de interrupciones del servicio, de errores en el
        contenido de terceros ni del uso que hagas de la información. Nada en estos términos limita los derechos que te otorgan las leyes
        mexicanas, incluida la Ley Federal de Protección al Consumidor cuando sea aplicable.
      </p>
    ),
  },
  {
    id: "modificaciones",
    titulo: "Cambios a estos términos",
    contenido: (
      <p>
        Podemos actualizar estos términos. Publicaremos la nueva versión en esta página con su fecha. Si sigues usando StarDex después de un
        cambio, se entiende que lo aceptas.
      </p>
    ),
  },
  {
    id: "ley",
    titulo: "Ley aplicable",
    contenido: (
      <p>
        Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Cualquier controversia se atenderá ante los tribunales
        competentes del estado de Veracruz, salvo que la ley te otorgue el derecho de acudir a otros.
      </p>
    ),
  },
  {
    id: "contacto",
    titulo: "Contacto",
    contenido: (
      <p>
        Para dudas, reportes o solicitudes escribe a <Correo />.
      </p>
    ),
  },
];

export default function Terminos() {
  return (
    <DocumentoLegal
      titulo="Términos de uso"
      intro={<p>Estas son las reglas para usar StarDex. Son cortas a propósito: léelas antes de crear tu cuenta.</p>}
      secciones={secciones}
      otro={{ href: "/privacidad", texto: "Leer el Aviso de privacidad" }}
    />
  );
}
