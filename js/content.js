/**
 * content.js — Contenido del recorrido de los 30 días.
 *
 * Estructura pensada para que completar los días restantes (8–30) sea solo
 * agregar objetos al array DIAS con el mismo formato. Los días sin redactar
 * se muestran como "próximamente" en la UI.
 *
 * Cada día:
 *   dia:     número del 1 al 30
 *   titulo:  frase corta y cálida que resume el día
 *   resumen: 1 línea que se ve en la tarjeta del día
 *   retos:   array de retos; cada uno { categoria, titulo, texto }
 *   consejo: cierre práctico y tranquilizador para ese día
 *
 * Las categorías salen de CATEGORIAS (deben coincidir con las del CLAUDE.md).
 */

// icono = nombre del icono de Lucide (https://lucide.dev) para cada tema.
const CATEGORIAS = {
  sueno:        { nombre: 'Sueño',                 icono: 'moon',        color: 'var(--cat-sueno)' },
  alimentacion: { nombre: 'Alimentación',          icono: 'milk',        color: 'var(--cat-alimentacion)' },
  llanto:       { nombre: 'Llanto y calma',        icono: 'droplets',    color: 'var(--cat-llanto)' },
  cuidados:     { nombre: 'Cuidados del bebé',     icono: 'baby',        color: 'var(--cat-cuidados)' },
  salud:        { nombre: 'Salud y señales',       icono: 'stethoscope', color: 'var(--cat-salud)' },
  vinculo:      { nombre: 'Vínculo y desarrollo',  icono: 'heart',       color: 'var(--cat-vinculo)' },
  padres:       { nombre: 'Bienestar de los padres', icono: 'coffee',    color: 'var(--cat-padres)' },
};

const TOTAL_DIAS = 30;

const DIAS = [
  {
    dia: 1,
    titulo: 'Bienvenidos al mundo',
    resumen: 'Piel con piel, primeras tomas y respirar juntos.',
    retos: [
      {
        categoria: 'vinculo',
        titulo: 'Piel con piel, sin prisa',
        texto:
          'Colocar a tu bebé sobre tu pecho desnudo lo calma, regula su temperatura y sus ' +
          'latidos, y arranca el vínculo. No hay que "hacer" nada más: tu calor y tu voz ya ' +
          'son suficientes. Papá también puede y debe hacerlo.',
      },
      {
        categoria: 'alimentacion',
        titulo: 'La primera toma',
        texto:
          'El calostro (esa primera leche amarillenta y espesa) es poquito pero perfecto: ' +
          'es el primer alimento y la primera defensa de tu bebé. Si vas con fórmula, también ' +
          'está bien. Lo importante hoy es empezar y pedir ayuda si algo duele o no encaja.',
      },
    ],
    consejo:
      'Hoy no tienes que entenderlo todo. Respira, mira a tu bebé y déjate acompañar. ' +
      'El primer día se trata de estar, no de saber.',
  },
  {
    dia: 2,
    titulo: 'Dormir casi todo el día',
    resumen: 'Es normal que duerma muchísimo. Descansa tú también.',
    retos: [
      {
        categoria: 'sueno',
        titulo: 'Un bebé muy dormilón',
        texto:
          'Un recién nacido duerme entre 16 y 18 horas al día, en tramos cortos de 2 a 3 horas, ' +
          'sin distinguir día de noche. No sigue horarios y no tiene que hacerlo todavía. ' +
          'Despiértalo con suavidad para comer si pasa de 3–4 horas sin toma.',
      },
      {
        categoria: 'cuidados',
        titulo: 'El pañal cuenta una historia',
        texto:
          'Las primeras cacas son oscuras y pegajosas (meconio): es normal y buena señal de que ' +
          'su intestino funciona. En los próximos días irán aclarándose. Cuenta pañales mojados: ' +
          'son la mejor pista de que está comiendo suficiente.',
      },
    ],
    consejo:
      'Regla de oro de este mes: duerme cuando el bebé duerma. La casa puede esperar; tu ' +
      'descanso, no tanto.',
  },
  {
    dia: 3,
    titulo: 'Llega la leche',
    resumen: 'La "subida" de leche y los primeros llantos con fuerza.',
    retos: [
      {
        categoria: 'alimentacion',
        titulo: 'La subida de la leche',
        texto:
          'Entre el día 2 y 5 tus pechos pueden ponerse más llenos, duros y calientes: es la ' +
          '"subida". Dar el pecho a menudo, sin horario fijo, es lo que mejor la regula. Si duele ' +
          'mucho o hay zonas rojas, no lo aguantes: consúltalo, tiene solución.',
      },
      {
        categoria: 'llanto',
        titulo: 'Llorar es su idioma',
        texto:
          'El llanto no es un fallo tuyo: es la única forma que tu bebé tiene de pedir algo. ' +
          'Hambre, pañal, sueño, calor, o simplemente ganas de brazos. Ir probando con calma ' +
          'no lo "malcría": lo que aprende es que el mundo responde cuando llama.',
      },
    ],
    consejo:
      'Si sientes que no das abasto, túrnate con tu pareja o con quien te acompañe. Nadie ' +
      'debería sostener esto en solitario.',
  },
  {
    dia: 4,
    titulo: 'Cuidar lo pequeño',
    resumen: 'El cordón umbilical y la primera señal a vigilar.',
    retos: [
      {
        categoria: 'cuidados',
        titulo: 'El cordón umbilical',
        texto:
          'Mantén el cordón limpio y seco; se caerá solo entre los 7 y 15 días. Dobla el pañal ' +
          'por debajo para que no lo roce y déjalo al aire. Si notas mal olor, pus o piel muy ' +
          'roja alrededor, consúltalo: son señales de que hay que revisarlo.',
      },
      {
        categoria: 'salud',
        titulo: 'Ojo con el color de la piel',
        texto:
          'Muchos bebés se ponen algo amarillentos estos días (ictericia); suele ser leve y ' +
          'pasajero. Míralo con luz natural. Si el amarillo llega a la barriga o las piernas, si ' +
          'come poco o está muy adormilado, llama a tu pediatra sin miedo a "molestar".',
      },
    ],
    consejo:
      'Preguntar no es exagerar. Ante la duda, una llamada al pediatra siempre vale más que ' +
      'una noche de angustia.',
  },
  {
    dia: 5,
    titulo: 'La hora del llanto',
    resumen: 'Cólicos y llanto de la tarde: técnicas para calmar.',
    retos: [
      {
        categoria: 'llanto',
        titulo: 'El llanto de la tarde-noche',
        texto:
          'Muchos bebés lloran más al final del día sin causa clara. Prueba las 5 "S": envolverlo ' +
          '(swaddle), ponerlo de lado en tus brazos, mecerlo suave, un sonido constante (shhh o ' +
          'ruido blanco) y algo para succionar. No siempre para al instante: darte permiso para ' +
          'no lograrlo también es parte.',
      },
      {
        categoria: 'padres',
        titulo: 'Cuando el llanto te supera',
        texto:
          'Si el llanto te desborda, deja al bebé seguro en su cuna, sal un momento, respira y ' +
          'vuelve. Un bebé llorando unos minutos en lugar seguro está bien; un adulto al límite, ' +
          'no. Cuidarte a ti también es cuidarlo a él.',
      },
    ],
    consejo:
      'Ningún bebé llora para castigarte. Y ningún padre es peor por necesitar una pausa. ' +
      'Las dos cosas son ciertas a la vez.',
  },
  {
    dia: 6,
    titulo: 'También los papás sienten',
    resumen: 'El "baby blues" y apoyarse en pareja.',
    retos: [
      {
        categoria: 'padres',
        titulo: 'La montaña rusa emocional',
        texto:
          'Llorar sin motivo, sentirte sensible o abrumada en estos primeros días es muy común ' +
          '(el "baby blues") y suele pasar en una o dos semanas. Hablarlo, dormir a ratos y ' +
          'aceptar ayuda alivia. Si la tristeza es intensa o no cede, pídelo con un profesional: ' +
          'es salud, no debilidad.',
      },
      {
        categoria: 'vinculo',
        titulo: 'Un equipo de dos',
        texto:
          'Repartir tareas concretas evita que todo el peso caiga en una sola persona: uno ' +
          'cambia y hace dormir, el otro alimenta o prepara comida. Cuidarse mutuamente hoy ' +
          'construye la base para las semanas que vienen.',
      },
    ],
    consejo:
      'Pedir ayuda no es fallar como padre o madre; es exactamente lo que un buen padre o ' +
      'madre hace.',
  },
  {
    dia: 7,
    titulo: 'Una semana juntos',
    resumen: 'Primer control médico y celebrar lo logrado.',
    retos: [
      {
        categoria: 'salud',
        titulo: 'El primer control',
        texto:
          'En estos días suele tocar la primera revisión con el pediatra: peso, alimentación y ' +
          'cómo va todo. Llega con tus dudas anotadas, por pequeñas que parezcan; no hay pregunta ' +
          'tonta. Es tu espacio para salir más tranquilo.',
      },
      {
        categoria: 'vinculo',
        titulo: 'Ya se reconocen',
        texto:
          'Tu bebé todavía ve borroso, pero distingue tu olor, tu voz y tu cara a corta distancia. ' +
          'Háblale, cántale, sostén su mirada al alimentarlo: cada rato así es desarrollo puro, ' +
          'aunque parezca "no hacer nada".',
      },
    ],
    consejo:
      'Sobreviviste a la primera semana, la más intensa. Mira atrás un segundo: lo estás ' +
      'haciendo mejor de lo que crees.',
  },
  {
    dia: 8,
    titulo: 'Pide y pide comer',
    resumen: 'Tomas muy seguidas: no es que te falte leche.',
    retos: [
      {
        categoria: 'alimentacion',
        titulo: 'Las tomas en racimo',
        texto:
          'Hay ratos, sobre todo al caer la tarde, en que tu bebé quiere pecho o biberón una y ' +
          'otra vez. Se llama "toma en racimo" y es normal: así regula tu producción y se calma. ' +
          'No significa que te quedes sin leche ni que se quede con hambre.',
      },
      {
        categoria: 'padres',
        titulo: 'Prepara tu rincón',
        texto:
          'Si vas a pasar horas alimentando, arma un rincón cómodo: agua a mano, un cojín, algo ' +
          'de picar y el cargador del teléfono cerca. Cuidar tu espalda y tu ánimo también ' +
          'alimenta a tu bebé.',
      },
    ],
    consejo:
      'Que pida mucho no es una falla tuya: es su forma de crecer y de pedirte cercanía. ' +
      'Déjate acompañar en esas tardes largas.',
  },
  {
    dia: 9,
    titulo: 'Se cae el cordón',
    resumen: 'El ombligo sana y llega el primer baño de verdad.',
    retos: [
      {
        categoria: 'cuidados',
        titulo: 'Cuando el cordón se suelta',
        texto:
          'Por estos días el muñón del cordón suele caerse solo. Es normal ver una gotita de ' +
          'sangre o una costra pequeña; se limpia con suavidad y se deja secar. Si la piel ' +
          'alrededor queda muy roja, huele mal o supura, consúltalo con tu pediatra.',
      },
      {
        categoria: 'cuidados',
        titulo: 'El primer baño en tina',
        texto:
          'Una vez sano el ombligo puedes bañarlo en agua tibia. No hace falta a diario: 2 o 3 ' +
          'veces por semana basta y cuida su piel. Ten todo listo antes, sostén siempre su ' +
          'cabecita y nunca lo dejes solo, ni un segundo, cerca del agua.',
      },
    ],
    consejo:
      'El baño puede volverse un ratito de calma para los dos. Si a tu bebé no le gusta al ' +
      'principio, dale tiempo: se irá acostumbrando.',
  },
  {
    dia: 10,
    titulo: 'Noches del revés',
    resumen: 'Aún confunde el día con la noche. Es pasajero.',
    retos: [
      {
        categoria: 'sueno',
        titulo: 'Todavía no distingue día y noche',
        texto:
          'Muchos bebés están más despiertos justo de noche. Su reloj interno aún se está ' +
          'formando y puede tardar algunas semanas. De día, deja entrar luz y sonidos normales; ' +
          'de noche, poca luz, voz bajita y sin estímulos. Poco a poco irá aprendiendo.',
      },
      {
        categoria: 'padres',
        titulo: 'Sobrevivir a las noches',
        texto:
          'Túrnense los turnos de noche siempre que se pueda, aunque uno duerma en otro cuarto ' +
          'un par de horas. Dormir de a ratos es agotador, pero es temporal. Pedir que alguien ' +
          'venga de día a cuidar mientras duermes no es lujo: es necesidad.',
      },
    ],
    consejo:
      'No estás haciendo nada mal si las noches son un caos: es pura biología de recién nacido. ' +
      'Esto cambia, te lo prometemos.',
  },
  {
    dia: 11,
    titulo: 'Brazos que calman',
    resumen: 'El contacto y el porteo como medicina para el llanto.',
    retos: [
      {
        categoria: 'llanto',
        titulo: 'El poder del contacto',
        texto:
          'Cargarlo, mecerlo y tenerlo pegado al cuerpo es una de las formas más eficaces de ' +
          'calmar el llanto: le recuerda al vientre. Un fular o mochila ergonómica te deja las ' +
          'manos libres y reparte su peso. No lo "acostumbras mal": le das seguridad.',
      },
      {
        categoria: 'vinculo',
        titulo: 'Piel con piel, otra vez',
        texto:
          'El piel con piel no era solo del primer día. A esta edad sigue bajando el estrés de ' +
          'los dos, ayuda con la lactancia y afianza el vínculo. Papá o mamá, da igual: ese ' +
          'contacto es un idioma que tu bebé entiende perfecto.',
      },
    ],
    consejo:
      'Cuando nada más funcione, tus brazos casi siempre bastan. No es rendirse: es justo lo ' +
      'que tu bebé necesita.',
  },
  {
    dia: 12,
    titulo: 'Devuelve un poquito',
    resumen: 'Regurgitar es normal; cómo distinguirlo del reflujo molesto.',
    retos: [
      {
        categoria: 'alimentacion',
        titulo: 'Bocanadas después de comer',
        texto:
          'Que devuelva un chorrito de leche tras las tomas es muy común: su válvula del estómago ' +
          'aún es inmadura. Ayuda hacerlo eructar, no apretarle la barriga y mantenerlo un poco ' +
          'incorporado un rato después de comer. Suele mejorar solo con los meses.',
      },
      {
        categoria: 'salud',
        titulo: 'Cuándo sí consultar',
        texto:
          'Si vomita con mucha fuerza y de forma repetida, rechaza el alimento, no gana peso o lo ' +
          'notas incómodo y con mucho llanto al comer, coméntalo con tu pediatra. Regurgitar sin ' +
          'molestia es normal; el malestar constante merece una revisión.',
      },
    ],
    consejo:
      'Un babero y varias mudas se vuelven tus mejores aliados. Casi siempre es más aparatoso ' +
      'que preocupante.',
  },
  {
    dia: 13,
    titulo: 'Su piel de estreno',
    resumen: 'Descamación, granitos y costra láctea: casi todo normal.',
    retos: [
      {
        categoria: 'cuidados',
        titulo: 'Piel que se pela y granitos',
        texto:
          'Es normal que la piel se descame los primeros días y que aparezcan puntitos blancos ' +
          '(milium) o granitos en la cara. No los aprietes; se van solos. Una crema suave sin ' +
          'perfume ayuda con la resequedad. Menos productos casi siempre es mejor.',
      },
      {
        categoria: 'cuidados',
        titulo: 'La costra láctea',
        texto:
          'Esas escamitas amarillentas en el cuero cabelludo son costra láctea: no dan comezón ni ' +
          'duelen. Puedes ablandarlas con un poco de aceite y peinar suave. No la arranques. ' +
          'Es cosmética y desaparece con el tiempo.',
      },
    ],
    consejo:
      'La piel de tu bebé se está adaptando al mundo, igual que ustedes. Casi todo lo raro de ' +
      'estas semanas es pasajero.',
  },
  {
    dia: 14,
    titulo: 'Dos semanas juntos',
    resumen: 'Recuperó su peso de nacimiento: buena señal.',
    retos: [
      {
        categoria: 'salud',
        titulo: 'La báscula da buenas noticias',
        texto:
          'Es normal que en los primeros días bajara algo de peso; alrededor de las dos semanas ' +
          'suele recuperar el de nacimiento. Es una de las mejores señales de que la alimentación ' +
          'va bien. Tu pediatra lo confirma en los controles: confía en esa curva, no en el número suelto.',
      },
      {
        categoria: 'padres',
        titulo: 'Reconoce lo andado',
        texto:
          'Llevas dos semanas aprendiendo un trabajo nuevo sin manual y durmiendo a medias. Para ' +
          'un momento y date crédito: cada toma, cada pañal, cada noche en vela es cuidado real. ' +
          'Lo estás logrando.',
      },
    ],
    consejo:
      'Medir el avance de tu bebé también es medir el tuyo. Han crecido los dos en estas dos ' +
      'semanas.',
  },
  {
    dia: 15,
    titulo: 'Ratos bien despierto',
    resumen: 'Empieza a mirar el mundo. Estímulos suaves, sin exagerar.',
    retos: [
      {
        categoria: 'vinculo',
        titulo: 'Sus primeras ventanas de alerta',
        texto:
          'Cada vez pasa ratitos tranquilo y despierto, mirando alrededor. Es su momento ideal ' +
          'para conectar: acércale tu cara, háblale, muéstrale contrastes suaves (blanco y negro ' +
          'le llaman mucho). No necesita juguetes caros; te necesita a ti.',
      },
      {
        categoria: 'sueno',
        titulo: 'Sin sobreestimular',
        texto:
          'Demasiados estímulos lo cansan y luego cuesta más calmarlo o dormirlo. Si voltea la ' +
          'cara, bosteza o se pone quisquilloso, está diciendo "ya fue suficiente". Bajar el ' +
          'ritmo a tiempo evita muchos llantos.',
      },
    ],
    consejo:
      'Tu bebé aprende del mundo en dosis pequeñas. Un rato de juego suave y luego calma: ese ' +
      'es todo el plan.',
  },
  {
    dia: 16,
    titulo: 'La alimentación se acomoda',
    resumen: 'Ya le van tomando el ritmo, pecho o biberón.',
    retos: [
      {
        categoria: 'alimentacion',
        titulo: 'Cada vez más en confianza',
        texto:
          'A estas alturas muchas familias sienten que ya "se entienden" en las tomas: mejor ' +
          'agarre, menos dolor, tiempos más claros. Si das fórmula, ya tienes tu rutina de ' +
          'preparación e higiene. Lo que funciona para ustedes es lo correcto.',
      },
      {
        categoria: 'padres',
        titulo: 'Menos dudas, más instinto',
        texto:
          'Vas reconociendo sus señales de hambre antes del llanto: se lleva la mano a la boca, ' +
          'busca, se inquieta. Confiar en lo que observas, más que en el reloj, hace todo más ' +
          'fácil. Tu instinto ya está más afinado de lo que crees.',
      },
    ],
    consejo:
      'No existe una única forma correcta de alimentar. La mejor es la que mantiene a tu bebé ' +
      'creciendo y a ti en pie.',
  },
  {
    dia: 17,
    titulo: 'La tarde difícil',
    resumen: 'El llanto de la tarde sigue; ya tienes herramientas.',
    retos: [
      {
        categoria: 'llanto',
        titulo: 'Otra vez, las 5 técnicas',
        texto:
          'Si el llanto de la tarde continúa, vuelve a lo que calma: envolverlo, mecerlo de lado, ' +
          'un shhh o ruido blanco constante, movimiento suave y algo para succionar. Encadenar ' +
          'varias a la vez suele funcionar mejor que probar una por una.',
      },
      {
        categoria: 'padres',
        titulo: 'Repartan el desgaste',
        texto:
          'La "hora bruja" agota. Acuerden relevos: quince minutos cada uno, o quien esté más ' +
          'entero toma el turno. Si estás solo o sola y el llanto te supera, deja al bebé seguro ' +
          'en su cuna y respira un momento antes de volver.',
      },
    ],
    consejo:
      'Que llore pese a todo lo que haces no te convierte en mal padre o madre. A veces solo ' +
      'necesita descargar, y tú, sostenerlo.',
  },
  {
    dia: 18,
    titulo: 'Dormir seguro',
    resumen: 'Lo más importante del sueño: cómo y dónde acostarlo.',
    retos: [
      {
        categoria: 'salud',
        titulo: 'Las reglas del sueño seguro',
        texto:
          'Siempre boca arriba para dormir, sobre una superficie firme y plana, sin almohadas, ' +
          'peluches ni mantas sueltas, y sin exceso de abrigo. Compartir habitación (no la misma ' +
          'cama) los primeros meses es lo más recomendado. Estas reglas reducen mucho los riesgos.',
      },
      {
        categoria: 'sueno',
        titulo: 'Si practican colecho',
        texto:
          'Si duermen juntos, hazlo con cuidado: colchón firme, sin espacios donde encaje, lejos ' +
          'de cojines, y nunca si alguien fumó, bebió o tomó algo que dé mucho sueño. Un sofá o ' +
          'sillón para dormir con el bebé sí es peligroso: mejor evítalo siempre.',
      },
    ],
    consejo:
      'De todo lo de este mes, el sueño seguro es lo que no se negocia. Repásalo hasta que te ' +
      'salga sin pensar.',
  },
  {
    dia: 19,
    titulo: 'Detalles diminutos',
    resumen: 'Uñas, manitas y un ombligo ya sanado.',
    retos: [
      {
        categoria: 'cuidados',
        titulo: 'Esas uñas afiladas',
        texto:
          'Crecen rapidísimo y se rasguña solito. Córtalas rectas con una lima o tijeritas de ' +
          'bebé, mejor mientras duerme o come tranquilo. Evita los mitones todo el día: sus manos ' +
          'también le sirven para explorar y calmarse chupándose los dedos.',
      },
      {
        categoria: 'salud',
        titulo: 'Ombligo ya cicatrizado',
        texto:
          'Para estos días el ombligo suele estar seco y sano. Si notas un bultito que sale al ' +
          'llorar (hernia umbilical), casi siempre es leve y se resuelve solo con el tiempo; ' +
          'coméntalo en el control para quedarte tranquilo.',
      },
    ],
    consejo:
      'Los cuidados chiquitos también cuentan. Ir resolviéndolos con calma es parte de conocer ' +
      'a tu bebé.',
  },
  {
    dia: 20,
    titulo: 'Cómo estás tú',
    resumen: 'Tristeza que no cede: cuándo es momento de pedir ayuda.',
    retos: [
      {
        categoria: 'padres',
        titulo: 'Más allá del baby blues',
        texto:
          'Si la tristeza, la angustia o el vacío llevan más de dos semanas, te cuesta disfrutar ' +
          'o dormir aun cuando puedes, o aparecen pensamientos que te asustan, no es debilidad: ' +
          'puede ser depresión posparto y tiene tratamiento. Hablarlo con un profesional es un ' +
          'acto de cuidado, para ti y para tu bebé.',
      },
      {
        categoria: 'vinculo',
        titulo: 'También le pasa al otro',
        texto:
          'El agotamiento y el bajón emocional no son solo de quien parió: la pareja también ' +
          'puede vivirlos. Pregúntense de verdad cómo están, sin dar por hecho que el otro ' +
          'aguanta. Sostenerse mutuamente es parte del trabajo de estas semanas.',
      },
    ],
    consejo:
      'Pedir ayuda a tiempo no te hace menos padre o madre. Tu bienestar es parte de la salud ' +
      'de tu bebé, no algo aparte.',
  },
  {
    dia: 21,
    titulo: 'Tres semanas y visitas',
    resumen: 'Recibir cariño sin agotarte ni exponer al bebé.',
    retos: [
      {
        categoria: 'padres',
        titulo: 'Poner límites está bien',
        texto:
          'Las visitas se emocionan, pero tú marcas el ritmo: horarios cortos, avisar antes, ' +
          'manos limpias y nada de besos en la cara del bebé. Quien esté resfriado, mejor otro ' +
          'día. Decir "hoy no" no es grosería: es cuidar a tu familia.',
      },
      {
        categoria: 'vinculo',
        titulo: 'Que la ayuda sea ayuda',
        texto:
          'Cuando ofrezcan ayuda, acéptala en concreto: que traigan comida, laven platos o ' +
          'cuiden al bebé mientras duermes. El cariño más útil no es el que solo carga y toma ' +
          'fotos, sino el que te quita peso de encima.',
      },
    ],
    consejo:
      'Tu casa, tus reglas. Rodéate de quien te suma calma y suelta, con cariño, a quien te ' +
      'suma estrés.',
  },
  {
    dia: 22,
    titulo: 'De pronto, más hambre',
    resumen: 'Un brote de crecimiento revuelve las tomas y el sueño.',
    retos: [
      {
        categoria: 'alimentacion',
        titulo: 'El brote de las tres semanas',
        texto:
          'Si de golpe pide comer sin parar, duerme peor y está más inquieto, puede ser un brote ' +
          'de crecimiento. Dura pocos días. Si amamantas, dale a demanda: así tu cuerpo sube la ' +
          'producción para su nueva etapa. No es que tu leche ya no le alcance.',
      },
      {
        categoria: 'padres',
        titulo: 'Aguantar el chaparrón',
        texto:
          'Estos días intensos pasan factura. Baja expectativas, pide relevos y recuerda que es ' +
          'una fase con fecha de caducidad. Comer bien e hidratarte no es secundario cuando ' +
          'estás alimentando y sin dormir.',
      },
    ],
    consejo:
      'Un par de días revueltos casi siempre son un salto de crecimiento, no un problema. ' +
      'Resiste: pasa.',
  },
  {
    dia: 23,
    titulo: 'Asoma la rutina del sueño',
    resumen: 'Empieza a diferenciar, apenas, el día de la noche.',
    retos: [
      {
        categoria: 'sueno',
        titulo: 'Ayúdalo con las señales',
        texto:
          'Todavía es pronto para horarios, pero puedes ir marcando el contraste: días con luz, ' +
          'ruido y actividad; noches oscuras, calladas y aburridas. Con las semanas, su cuerpo ' +
          'irá agrupando el sueño más de noche. Constancia, sin exigirle.',
      },
      {
        categoria: 'vinculo',
        titulo: 'Un mini-ritual antes de dormir',
        texto:
          'Un gesto repetido cada noche —baño corto, luz baja, una canción, brazos— le enseña ' +
          'que llega la hora de descansar. No tiene que ser perfecto ni siempre igual; la ' +
          'repetición suave es la que va creando calma.',
      },
    ],
    consejo:
      'No buscas que "duerma toda la noche" todavía: buscas sembrar señales. Los frutos llegan ' +
      'más adelante.',
  },
  {
    dia: 24,
    titulo: 'El llanto en su punto alto',
    resumen: 'Cerca del mes el cólico puede intensificarse. Es una etapa.',
    retos: [
      {
        categoria: 'llanto',
        titulo: 'El pico del llanto',
        texto:
          'Muchos bebés lloran más entre la tercera semana y las seis, para luego ir bajando. ' +
          'Aunque agota, no significa que algo ande mal ni que lo hagas mal. Sigue probando ' +
          'consuelo, descarta hambre y pañal, y recuerda: es una curva que baja sola.',
      },
      {
        categoria: 'padres',
        titulo: 'Nunca lo sacudas',
        texto:
          'Cuando el llanto te desespere, deja al bebé seguro boca arriba en su cuna y sal a ' +
          'respirar unos minutos: es la decisión correcta. Sacudir a un bebé, aunque sea un ' +
          'instante, puede causar daños graves. Pedir relevo en ese momento es de valientes.',
      },
    ],
    consejo:
      'El llanto que hoy parece infinito tiene los días contados. Cuídate para poder ' +
      'sostenerlo: no tienes que poder tú solo.',
  },
  {
    dia: 25,
    titulo: 'Ni frío ni calor',
    resumen: 'Cómo abrigarlo justo, sin pasarte.',
    retos: [
      {
        categoria: 'cuidados',
        titulo: 'La regla de una capa más',
        texto:
          'Un buen truco: vístelo como tú, más una capa ligera. Revisa su nuca o pecho (no las ' +
          'manos, que suelen estar frescas): si está sudado o muy caliente, sobra abrigo. El ' +
          'exceso de calor incomoda y no conviene, sobre todo al dormir.',
      },
      {
        categoria: 'salud',
        titulo: 'Sol y aire con medida',
        texto:
          'A esta edad la piel es muy delicada: evita el sol directo y protégelo con sombra y ' +
          'ropa fresca. Salir a caminar a horas suaves les hace bien a los dos. Nada de bloqueador ' +
          'todavía en toda la piel; mejor sombra y gorrito.',
      },
    ],
    consejo:
      'Ante la duda, un bebé cómodo es uno ni sudado ni tiritando. Toca su nuca y ajusta: es ' +
      'más simple de lo que parece.',
  },
  {
    dia: 26,
    titulo: 'Señales que no se ignoran',
    resumen: 'Lo que debes tener claro para actuar rápido.',
    retos: [
      {
        categoria: 'salud',
        titulo: 'Fiebre en un recién nacido: urgencia',
        texto:
          'En un bebé de menos de tres meses, 38 °C o más es siempre motivo de consulta urgente, ' +
          'aunque se vea bien. Toma la temperatura en la axila si lo notas raro. No le des ' +
          'medicamentos por tu cuenta: primero, que lo valoren.',
      },
      {
        categoria: 'salud',
        titulo: 'Otras señales de alarma',
        texto:
          'Busca atención pronto si respira muy rápido o con dificultad, se ve muy decaído o ' +
          'difícil de despertar, no quiere comer varias tomas, moja muchos menos pañales, o lo ' +
          'ves con la piel amarilla intensa o azulada. Confía en tu instinto: si algo te asusta, consulta.',
      },
    ],
    consejo:
      'Guarda a mano el teléfono de tu pediatra y del servicio de urgencias. Saber cuándo ' +
      'actuar te quita miedo del resto del tiempo.',
  },
  {
    dia: 27,
    titulo: 'La primera sonrisa',
    resumen: 'Empieza a asomar la sonrisa que sí es para ti.',
    retos: [
      {
        categoria: 'vinculo',
        titulo: 'Sonrisas de verdad',
        texto:
          'Alrededor de esta edad muchos bebés regalan sus primeras sonrisas sociales: ya no son ' +
          'reflejos, son respuesta a tu cara y tu voz. Háblale de frente, sonríele, espera su ' +
          'turno. Esa ida y vuelta es su primera "conversación" y puro desarrollo.',
      },
      {
        categoria: 'padres',
        titulo: 'La recompensa que recarga',
        texto:
          'Después de semanas de entrega casi sin devolución, esa sonrisa llega como un premio. ' +
          'Déjate llenar por ella: son los momentos que hacen más llevaderas las noches duras. ' +
          'Te lo has ganado.',
      },
    ],
    consejo:
      'Toda la entrega de este mes empieza a tener respuesta. Guarda esa primera sonrisa: es ' +
      'solo la primera de muchas.',
  },
  {
    dia: 28,
    titulo: 'Volver a ser pareja',
    resumen: 'Reencontrarse, con paciencia y sin presión.',
    retos: [
      {
        categoria: 'padres',
        titulo: 'Su tiempo, sin culpa',
        texto:
          'Entre tomas y pañales, la pareja queda al final de la fila. Rescaten momentos ' +
          'pequeños: un café juntos, hablar diez minutos de algo que no sea el bebé, un abrazo ' +
          'sin prisa. Cuidar el "nosotros" también sostiene a la familia.',
      },
      {
        categoria: 'vinculo',
        titulo: 'La intimidad, a su ritmo',
        texto:
          'Retomar la intimidad no tiene fecha exacta: el cuerpo y las ganas se recuperan a ' +
          'distinto tiempo, y está bien. Hablarlo sin presión, con cariño y honestidad, importa ' +
          'más que apurarse. La cercanía también se cultiva fuera de la cama.',
      },
    ],
    consejo:
      'Siguen siendo dos personas, no solo papá y mamá. Cuidar eso no le quita nada a su bebé: ' +
      'le suma.',
  },
  {
    dia: 29,
    titulo: 'Asomarse al mundo',
    resumen: 'El primer paseo tranquilo, con calma y sin miedo.',
    retos: [
      {
        categoria: 'cuidados',
        titulo: 'Primeras salidas',
        texto:
          'Salir a caminar les sienta bien a ambos: aire, luz suave y un cambio de escena que ' +
          'levanta el ánimo. Lleva lo básico (pañales, muda, abrigo por si refresca) y evita ' +
          'multitudes y gente enferma. No hace falta ir lejos: la vuelta a la manzana ya cuenta.',
      },
      {
        categoria: 'vinculo',
        titulo: 'El mundo también estimula',
        texto:
          'Los sonidos, los árboles, la luz del día: todo eso es estímulo natural para tu bebé, ' +
          'sin necesidad de nada más. Cuéntale lo que ven, aunque no entienda las palabras. Tu ' +
          'voz narrando el mundo es de sus juegos favoritos.',
      },
    ],
    consejo:
      'Salir de casa, aunque sea un rato, oxigena a toda la familia. Empieza corto y ve a tu ' +
      'ritmo.',
  },
  {
    dia: 30,
    titulo: 'Cierras el primer mes',
    resumen: 'Miren atrás con orgullo y hacia adelante con calma.',
    retos: [
      {
        categoria: 'padres',
        titulo: 'Todo lo que ya saben',
        texto:
          'Hace un mes casi todo era incertidumbre; hoy reconoces sus llantos, sabes calmarlo y ' +
          'confías más en ti. No lo aprendiste de un libro: lo aprendiste conociéndolo. Eso ' +
          'nadie te lo quita, y solo irá a más.',
      },
      {
        categoria: 'salud',
        titulo: 'El control del mes',
        texto:
          'Alrededor del primer mes suele tocar revisión con el pediatra: peso, talla, ' +
          'alimentación, vacunas y tus dudas acumuladas. Llega con tu lista. Es un buen momento ' +
          'para confirmar que todo va bien y resolver lo que traes en la cabeza.',
      },
    ],
    consejo:
      'Sobrevivieron —y disfrutaron— el mes más intenso. Lo que viene ya no arranca de cero: ' +
      'arranca de todo lo que hoy ya saben. Felicidades, familia. 💛',
  },
];

// Exponer para app.js (sin módulos, todo en el ámbito global del navegador).
window.NIDO_CONTENT = { CATEGORIAS, DIAS, TOTAL_DIAS };
