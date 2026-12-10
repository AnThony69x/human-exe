export type HumanFact = { source: string; topic: string; question: string; answer: number; context: string };

export const HUMAN_FACTS: HumanFact[] = [
  { source: "Asch (1951)", topic: "Conformidad", question: "¿Qué % de personas dio al menos una vez una respuesta claramente incorrecta solo porque el grupo la dio?", answer: 75, context: "Asch (1951): tres de cada cuatro cedieron a la presión del grupo al menos una vez." },
  { source: "Milgram (1963)", topic: "Obediencia", question: "¿Qué % de participantes aplicó la descarga máxima de 450 V cuando una autoridad se lo pidió?", answer: 65, context: "Milgram (1963): la mayoría obedeció hasta el final." },
  { source: "Darley y Latané (1968)", topic: "Efecto espectador", question: "Hay humo entrando en la sala y estás con 2 desconocidos que no reaccionan. ¿Qué % avisó?", answer: 38, context: "Darley y Latané (1968): estando solas, avisó el 75%." },
  { source: "Svenson (1981)", topic: "Exceso de confianza", question: "¿Qué % de conductores estadounidenses se creía más seguro que el conductor medio?", answer: 88, context: "Svenson (1981): casi todos se creían por encima de la media, algo imposible." },
  { source: "Hauser et al. (2007)", topic: "Dilema del tranvía", question: "¿Qué % movería la palanca para salvar a 5 personas aunque muera 1?", answer: 89, context: "Hauser et al. (2007): el dilema del tranvía, con una clara mayoría a favor de mover la palanca." },
  { source: "Cohn et al. (2019, Science)", topic: "Honestidad", question: "¿Qué % de billeteras SIN dinero fueron devueltas?", answer: 40, context: "Cohn et al. (2019, Science): con dinero dentro, se devolvió el 51%." },
];
