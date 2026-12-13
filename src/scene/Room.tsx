import { Interactive } from './Interactive';
import { HoverLight } from './HoverLight';
import { ANCHORS } from './layout';
import { Island } from './diorama/Island';
import { Outdoor } from './diorama/Outdoor';
import { Building } from './diorama/Building';
import { Barrel, Bookshelf, PandaKeg, Rug, TableSet } from './diorama/Tavern';
import { Desk } from './objects/Desk';
import { Grimoire } from './objects/Grimoire';
import { QuestBoard } from './objects/QuestBoard';
import { Raven } from './objects/Raven';
import { Dragon } from './dragon/Dragon';

/**
 * Diorama: isla flotante con una taberna de vigas tudor (vibra Ventormenta/Elwynn),
 * remates de tejas y laca de estilo pandaren, y estandartes de dos facciones.
 *
 * Presupuesto de luces puntuales (cada una encarece todos los materiales):
 * fuego, monitor, vela del escritorio, 2 farolillos, ventana-luna, grimorio,
 * farol exterior y la luz de hover = 9.
 */
export function Room() {
  return (
    <group>
      <Island />
      <Outdoor />
      <Building />

      {/* Mobiliario de taberna */}
      <Rug position={[0.6, 0.02, 0.3]} />
      <TableSet position={[0.9, 0, 0.5]} />
      <Barrel position={[3.4, 0, -1.4]} />
      <Barrel position={[3.35, 0, -0.5]} scale={0.85} rotation={[0, 0.6, 0]} />
      <Barrel position={[3.38, 0.88, -1.0]} scale={0.8} lying rotation={[0, 0.2, 0]} />
      <PandaKeg position={[-3.25, 0, -3.3]} rotationY={Math.PI / 4} />
      <Bookshelf position={[-3.68, 0, -0.35]} rotationY={Math.PI / 2} />
      {/* el armero de la pared izquierda deja su sitio al emblema de la Horda (Building.tsx) */}

      {/* Objetos interactivos */}
      <Interactive id="about" position={ANCHORS.about.position} markerHeight={2.25}>
        <Desk />
      </Interactive>

      <Interactive id="projects" position={ANCHORS.projects.position} rotationY={Math.PI / 4} markerHeight={2.25}>
        <Grimoire />
      </Interactive>

      <Interactive id="skills" position={ANCHORS.skills.position} rotationY={Math.PI / 2} markerHeight={1.95}>
        <QuestBoard />
      </Interactive>

      <Interactive id="contact" position={ANCHORS.contact.position} rotationY={Math.PI / 2} markerHeight={0.75}>
        <Raven />
      </Interactive>

      <HoverLight />

      {/* Dragón Nimbo Negro: vuela solo en bucle (ajustes en dragon/config.ts) */}
      <Dragon />
    </group>
  );
}
