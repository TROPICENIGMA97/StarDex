import type { Metadata } from "next";
import DocumentoLegal, { Correo, Externo, type Seccion } from "@/components/DocumentoLegal";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Qué datos personales trata StarDex, para qué, con quién y cómo ejercer tus derechos ARCO.",
};

const secciones: Seccion[] = [
  {
    id: "responsable",
    titulo: "Quién es responsable de tus datos",
    contenido: (
      <>
        <p>
          El responsable del tratamiento de tus datos personales es <strong>Ulises Camacho Pérez</strong>, persona física y
          desarrollador de StarDex, con domicilio en Amatlán de los Reyes, Veracruz, México.
        </p>
        <p>
          Para cualquier asunto de privacidad, incluidas las solicitudes de derechos ARCO, el medio de contacto es el correo <Correo />.
        </p>
      </>
    ),
  },
  {
    id: "datos",
    titulo: "Qué datos tratamos",
    contenido: (
      <>
        <h3>Si creas una cuenta</h3>
        <ul>
          <li>
            <strong>Con tu correo:</strong> tu dirección de correo electrónico, para enviarte el enlace de acceso.
          </li>
          <li>
            <strong>Con Google:</strong> tu nombre, correo, foto de perfil y el identificador de tu cuenta de Google. Solo pedimos los
            permisos básicos de identidad (<em>openid</em>, <em>email</em> y <em>profile</em>). Nunca recibimos tu contraseña de Google
            ni accedemos a tu Gmail, Drive, contactos u otros datos de tu cuenta.
          </li>
          <li>La fecha en que creaste tu cuenta y la de tu último acceso.</li>
        </ul>
        <h3>Al usar el sitio, con o sin cuenta</h3>
        <ul>
          <li>
            <strong>Datos técnicos:</strong> dirección IP, tipo de navegador y fecha y hora de las solicitudes. Quedan en los registros de
            seguridad de nuestros proveedores de alojamiento y de autenticación.
          </li>
          <li>
            <strong>Búsquedas:</strong> lo que escribes en el buscador se usa solo para consultar Wikipedia en ese momento. No lo guardamos
            ligado a ti.
          </li>
          <li>
            <strong>Visitas:</strong> contamos cuántas veces se abre el perfil de cada persona famosa para mostrar “Lo más visto”. Ese
            contador no guarda quién hizo la visita.
          </li>
        </ul>
        <h3>Lo que se queda en tu navegador</h3>
        <p>
          La lista de <strong>Mis estrellas</strong> se guarda en el almacenamiento local de tu navegador. No la recibimos. Puedes borrarla
          cuando quieras desde la configuración de tu navegador.
        </p>
        <h3>Lo que no tratamos</h3>
        <p>
          StarDex no pide ni trata datos personales sensibles, financieros ni patrimoniales. Te pedimos que no los escribas en el buscador ni
          nos los envíes por correo.
        </p>
      </>
    ),
  },
  {
    id: "finalidades",
    titulo: "Para qué usamos tus datos",
    contenido: (
      <>
        <p>Usamos tus datos solo para estas finalidades, que son necesarias para el servicio que nos pides:</p>
        <ul>
          <li>Crear tu cuenta, identificarte e iniciar y cerrar tu sesión.</li>
          <li>Mostrar tu nombre y tu foto en el menú de tu cuenta.</li>
          <li>Guardar a las personas que sigues, cuando esa función se sincronice con tu cuenta.</li>
          <li>Proteger el sitio: evitar abusos, accesos no autorizados y fallas técnicas.</li>
          <li>Responder tus solicitudes, dudas y quejas.</li>
        </ul>
        <p>
          <strong>No hay finalidades secundarias.</strong> No usamos tus datos para publicidad, mercadotecnia ni perfilamiento, y no los
          vendemos. Si algún día quisiéramos usarlos para otra finalidad, actualizaríamos este aviso y te pediríamos tu consentimiento antes.
        </p>
      </>
    ),
  },
  {
    id: "proveedores",
    titulo: "Con quién se comparten",
    contenido: (
      <>
        <p>
          Para funcionar, StarDex se apoya en proveedores que tratan tus datos <strong>por cuenta nuestra</strong> y solo para darnos su
          servicio. La ley los llama personas encargadas, y no pueden usar tus datos para fines propios:
        </p>
        <ul>
          <li>
            <strong>Supabase</strong>: base de datos y sistema de inicio de sesión (
            <Externo href="https://supabase.com/privacy">su aviso de privacidad</Externo>).
          </li>
          <li>
            <strong>Vercel</strong>: alojamiento del sitio (<Externo href="https://vercel.com/legal/privacy-policy">su aviso de privacidad</Externo>).
          </li>
          <li>
            <strong>Google</strong>: solo si eliges entrar con Google, para confirmar tu identidad (
            <Externo href="https://policies.google.com/privacy">Política de Privacidad de Google</Externo>).
          </li>
        </ul>
        <p>Sus servidores pueden estar fuera de México, por ejemplo en Estados Unidos.</p>
        <p>
          No transferimos tus datos a otros terceros. La única excepción serían los casos en que la ley lo permite sin tu consentimiento,
          como un requerimiento de una autoridad competente (artículo 36 de la Ley Federal de Protección de Datos Personales en Posesión de
          los Particulares).
        </p>
      </>
    ),
  },
  {
    id: "terceros",
    titulo: "Contenido de otros sitios",
    contenido: (
      <>
        <p>
          Las biografías, fotos, canciones y videos vienen de servicios externos. Cuando ves una página, tu navegador se conecta directamente
          con ellos para descargar ese contenido, así que pueden recibir tu dirección IP y datos de tu navegador. Cada uno se rige por su
          propio aviso de privacidad:
        </p>
        <ul>
          <li>
            <strong>Wikipedia y Wikimedia Commons</strong> (textos y fotos):{" "}
            <Externo href="https://foundation.wikimedia.org/wiki/Policy:Privacy_policy/es">política de privacidad</Externo>.
          </li>
          <li>
            <strong>Deezer</strong> (fragmentos de canciones de 30 segundos):{" "}
            <Externo href="https://www.deezer.com/legal/personal-datas">política de privacidad</Externo>.
          </li>
          <li>
            <strong>TMDB</strong> (imágenes de películas): <Externo href="https://www.themoviedb.org/privacy-policy">política de privacidad</Externo>.
          </li>
          <li>
            <strong>YouTube</strong> (escenas y jugadas): StarDex usa los <strong>Servicios de API de YouTube</strong> para encontrar videos
            públicos. Al buscarlos no envía ningún dato tuyo a YouTube. El reproductor se carga en modo de privacidad mejorada
            (youtube-nocookie.com) y solo cuando das clic en un video. Desde ese momento aplica la{" "}
            <Externo href="https://policies.google.com/privacy">Política de Privacidad de Google</Externo>.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    titulo: "Cookies y tecnologías similares",
    contenido: (
      <>
        <p>
          StarDex usa solo las cookies necesarias para mantener tu sesión abierta (empiezan con <code>sb-</code>). No usamos cookies de
          analítica, de publicidad ni de rastreo entre sitios. Si las bloqueas, el sitio funciona, pero no podrás iniciar sesión.
        </p>
        <p>
          El almacenamiento local del navegador guarda tu lista de Mis estrellas. Si reproduces un video, YouTube puede guardar sus propias
          cookies.
        </p>
      </>
    ),
  },
  {
    id: "limitar",
    titulo: "Cómo limitar el uso de tus datos",
    contenido: (
      <ul>
        <li>Puedes usar StarDex sin cuenta: buscar, leer biografías y escuchar fragmentos no requiere registrarte.</li>
        <li>Puedes bloquear o borrar cookies y el almacenamiento local desde tu navegador.</li>
        <li>
          Si entraste con Google, puedes quitarle el acceso a StarDex cuando quieras en{" "}
          <Externo href="https://myaccount.google.com/connections">la página de conexiones de tu cuenta de Google</Externo>. Esto no borra
          tu cuenta de StarDex. Para borrarla, sigue el procedimiento de la siguiente sección.
        </li>
      </ul>
    ),
  },
  {
    id: "arco",
    titulo: "Tus derechos ARCO y cómo ejercerlos",
    contenido: (
      <>
        <p>
          Tienes derecho a <strong>Acceder</strong> a tus datos, <strong>Rectificarlos</strong> si son inexactos, <strong>Cancelarlos</strong>{" "}
          (borrar tu cuenta) y <strong>Oponerte</strong> a su tratamiento. También puedes <strong>revocar tu consentimiento</strong> en
          cualquier momento, sin efectos hacia el pasado.
        </p>
        <p>
          Envía tu solicitud a <Correo /> con el asunto “Derechos ARCO”, desde el correo de tu cuenta si es posible, e incluye:
        </p>
        <ol>
          <li>Tu nombre y un correo para responderte.</li>
          <li>Algo que acredite tu identidad o, si actúas por otra persona, tu representación.</li>
          <li>Qué derecho quieres ejercer y, salvo en el de acceso, qué datos.</li>
          <li>Cualquier dato que nos ayude a encontrar tu información.</li>
        </ol>
        <p>
          Te responderemos en un máximo de <strong>20 días</strong> y, si procede, lo haremos efectivo dentro de los <strong>15 días</strong>{" "}
          siguientes. Estos plazos pueden ampliarse una vez cuando se justifique. El trámite es gratuito.
        </p>
        <p>
          Si no recibes respuesta o no estás de acuerdo con ella, puedes presentar una solicitud de protección de derechos ante la{" "}
          <strong>Secretaría Anticorrupción y Buen Gobierno</strong>, autoridad en la materia.
        </p>
      </>
    ),
  },
  {
    id: "conservacion",
    titulo: "Cuánto tiempo guardamos tus datos",
    contenido: (
      <p>
        Mientras tengas una cuenta. Si pides cancelarla, tus datos se bloquean y después se suprimen de forma definitiva, salvo lo que una ley
        nos obligue a conservar. Los registros técnicos de los proveedores se eliminan según sus propios plazos de retención.
      </p>
    ),
  },
  {
    id: "seguridad",
    titulo: "Cómo protegemos tus datos",
    contenido: (
      <p>
        Las conexiones van cifradas (HTTPS), las claves de servidor nunca llegan a tu navegador y la base de datos usa reglas de seguridad
        por fila para que cada cuenta solo pueda modificar lo suyo. Ningún sistema es infalible. Si ocurriera una vulneración que afecte
        de forma significativa tus derechos, te avisaríamos sin demora.
      </p>
    ),
  },
  {
    id: "menores",
    titulo: "Menores de edad",
    contenido: (
      <p>
        Para crear una cuenta debes ser mayor de edad o contar con la autorización de tu madre, padre o tutor. Si sabes que un menor creó una
        cuenta sin esa autorización, escríbenos y la eliminaremos.
      </p>
    ),
  },
  {
    id: "cambios",
    titulo: "Cambios a este aviso",
    contenido: (
      <p>
        Publicaremos cualquier cambio en esta misma página y actualizaremos la fecha de arriba. Si el cambio es importante, también lo
        avisaremos en el sitio.
      </p>
    ),
  },
  {
    id: "consentimiento",
    titulo: "Tu consentimiento",
    contenido: (
      <p>
        Al crear tu cuenta, después de haber tenido este aviso a tu disposición, aceptas el tratamiento de tus datos en los términos aquí
        descritos. Puedes revocar ese consentimiento como se explica en la sección de derechos ARCO.
      </p>
    ),
  },
];

export default function Privacidad() {
  return (
    <DocumentoLegal
      titulo="Aviso de privacidad"
      intro={
        <p>
          StarDex es un sitio para seguir la historia, la música y los mejores momentos de personas que inspiran. Este aviso explica qué
          datos personales tratamos, para qué y cómo puedes ejercer tus derechos, conforme a la Ley Federal de Protección de Datos Personales
          en Posesión de los Particulares.
        </p>
      }
      secciones={secciones}
      otro={{ href: "/terminos", texto: "Leer los Términos de uso" }}
    />
  );
}
