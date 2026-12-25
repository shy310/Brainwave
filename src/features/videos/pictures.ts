// The lesson pictures (names in shared/pictures.ts), drawn with Phosphor icons.
// Kept apart from '@/ui/icons' so only the video player downloads them.
import type { Icon } from '@phosphor-icons/react';
import type { Picture } from '@shared/pictures';
import { Sun } from '@phosphor-icons/react/dist/csr/Sun';
import { Moon } from '@phosphor-icons/react/dist/csr/Moon';
import { Star } from '@phosphor-icons/react/dist/csr/Star';
import { Planet } from '@phosphor-icons/react/dist/csr/Planet';
import { GlobeHemisphereWest } from '@phosphor-icons/react/dist/csr/GlobeHemisphereWest';
import { Rocket } from '@phosphor-icons/react/dist/csr/Rocket';
import { Cloud } from '@phosphor-icons/react/dist/csr/Cloud';
import { CloudRain } from '@phosphor-icons/react/dist/csr/CloudRain';
import { Snowflake } from '@phosphor-icons/react/dist/csr/Snowflake';
import { Wind } from '@phosphor-icons/react/dist/csr/Wind';
import { Fire } from '@phosphor-icons/react/dist/csr/Fire';
import { Lightning } from '@phosphor-icons/react/dist/csr/Lightning';
import { Drop } from '@phosphor-icons/react/dist/csr/Drop';
import { Waves } from '@phosphor-icons/react/dist/csr/Waves';
import { Mountains } from '@phosphor-icons/react/dist/csr/Mountains';
import { Rainbow } from '@phosphor-icons/react/dist/csr/Rainbow';
import { Tree } from '@phosphor-icons/react/dist/csr/Tree';
import { Leaf } from '@phosphor-icons/react/dist/csr/Leaf';
import { Flower } from '@phosphor-icons/react/dist/csr/Flower';
import { Plant } from '@phosphor-icons/react/dist/csr/Plant';
import { Cactus } from '@phosphor-icons/react/dist/csr/Cactus';
import { Acorn } from '@phosphor-icons/react/dist/csr/Acorn';
import { Grains } from '@phosphor-icons/react/dist/csr/Grains';
import { Fish } from '@phosphor-icons/react/dist/csr/Fish';
import { Bird } from '@phosphor-icons/react/dist/csr/Bird';
import { Dog } from '@phosphor-icons/react/dist/csr/Dog';
import { Cat } from '@phosphor-icons/react/dist/csr/Cat';
import { Cow } from '@phosphor-icons/react/dist/csr/Cow';
import { Horse } from '@phosphor-icons/react/dist/csr/Horse';
import { Rabbit } from '@phosphor-icons/react/dist/csr/Rabbit';
import { Butterfly } from '@phosphor-icons/react/dist/csr/Butterfly';
import { Bug } from '@phosphor-icons/react/dist/csr/Bug';
import { Egg } from '@phosphor-icons/react/dist/csr/Egg';
import { Orange } from '@phosphor-icons/react/dist/csr/Orange';
import { Carrot } from '@phosphor-icons/react/dist/csr/Carrot';
import { Bread } from '@phosphor-icons/react/dist/csr/Bread';
import { Pizza } from '@phosphor-icons/react/dist/csr/Pizza';
import { Cookie } from '@phosphor-icons/react/dist/csr/Cookie';
import { Cake } from '@phosphor-icons/react/dist/csr/Cake';
import { Person } from '@phosphor-icons/react/dist/csr/Person';
import { PersonSimpleRun } from '@phosphor-icons/react/dist/csr/PersonSimpleRun';
import { Users } from '@phosphor-icons/react/dist/csr/Users';
import { Student } from '@phosphor-icons/react/dist/csr/Student';
import { Baby } from '@phosphor-icons/react/dist/csr/Baby';
import { Heart } from '@phosphor-icons/react/dist/csr/Heart';
import { Brain } from '@phosphor-icons/react/dist/csr/Brain';
import { Eye } from '@phosphor-icons/react/dist/csr/Eye';
import { Ear } from '@phosphor-icons/react/dist/csr/Ear';
import { Hand } from '@phosphor-icons/react/dist/csr/Hand';
import { Bone } from '@phosphor-icons/react/dist/csr/Bone';
import { Tooth } from '@phosphor-icons/react/dist/csr/Tooth';
import { Footprints } from '@phosphor-icons/react/dist/csr/Footprints';
import { Virus } from '@phosphor-icons/react/dist/csr/Virus';
import { Pill } from '@phosphor-icons/react/dist/csr/Pill';
import { Syringe } from '@phosphor-icons/react/dist/csr/Syringe';
import { Dna } from '@phosphor-icons/react/dist/csr/Dna';
import { Atom } from '@phosphor-icons/react/dist/csr/Atom';
import { Flask } from '@phosphor-icons/react/dist/csr/Flask';
import { TestTube } from '@phosphor-icons/react/dist/csr/TestTube';
import { Microscope } from '@phosphor-icons/react/dist/csr/Microscope';
import { Magnet } from '@phosphor-icons/react/dist/csr/Magnet';
import { Thermometer } from '@phosphor-icons/react/dist/csr/Thermometer';
import { Lightbulb } from '@phosphor-icons/react/dist/csr/Lightbulb';
import { Plug } from '@phosphor-icons/react/dist/csr/Plug';
import { Gear } from '@phosphor-icons/react/dist/csr/Gear';
import { Hammer } from '@phosphor-icons/react/dist/csr/Hammer';
import { Scales } from '@phosphor-icons/react/dist/csr/Scales';
import { Ruler } from '@phosphor-icons/react/dist/csr/Ruler';
import { Cube } from '@phosphor-icons/react/dist/csr/Cube';
import { DiceSix } from '@phosphor-icons/react/dist/csr/DiceSix';
import { Sphere } from '@phosphor-icons/react/dist/csr/Sphere';
import { House } from '@phosphor-icons/react/dist/csr/House';
import { Buildings } from '@phosphor-icons/react/dist/csr/Buildings';
import { Factory } from '@phosphor-icons/react/dist/csr/Factory';
import { Bridge } from '@phosphor-icons/react/dist/csr/Bridge';
import { Wall } from '@phosphor-icons/react/dist/csr/Wall';
import { CastleTurret } from '@phosphor-icons/react/dist/csr/CastleTurret';
import { Church } from '@phosphor-icons/react/dist/csr/Church';
import { Mosque } from '@phosphor-icons/react/dist/csr/Mosque';
import { Synagogue } from '@phosphor-icons/react/dist/csr/Synagogue';
import { Tent } from '@phosphor-icons/react/dist/csr/Tent';
import { Car } from '@phosphor-icons/react/dist/csr/Car';
import { Truck } from '@phosphor-icons/react/dist/csr/Truck';
import { Bus } from '@phosphor-icons/react/dist/csr/Bus';
import { Train } from '@phosphor-icons/react/dist/csr/Train';
import { Airplane } from '@phosphor-icons/react/dist/csr/Airplane';
import { Bicycle } from '@phosphor-icons/react/dist/csr/Bicycle';
import { Boat } from '@phosphor-icons/react/dist/csr/Boat';
import { Tractor } from '@phosphor-icons/react/dist/csr/Tractor';
import { SoccerBall } from '@phosphor-icons/react/dist/csr/SoccerBall';
import { Basketball } from '@phosphor-icons/react/dist/csr/Basketball';
import { Balloon } from '@phosphor-icons/react/dist/csr/Balloon';
import { Gift } from '@phosphor-icons/react/dist/csr/Gift';
import { Coin } from '@phosphor-icons/react/dist/csr/Coin';
import { Money } from '@phosphor-icons/react/dist/csr/Money';
import { Bank } from '@phosphor-icons/react/dist/csr/Bank';
import { ShoppingCart } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { Clock } from '@phosphor-icons/react/dist/csr/Clock';
import { Hourglass } from '@phosphor-icons/react/dist/csr/Hourglass';
import { Calendar } from '@phosphor-icons/react/dist/csr/Calendar';
import { Key } from '@phosphor-icons/react/dist/csr/Key';
import { Lock } from '@phosphor-icons/react/dist/csr/Lock';
import { DeviceMobile } from '@phosphor-icons/react/dist/csr/DeviceMobile';
import { Laptop } from '@phosphor-icons/react/dist/csr/Laptop';
import { Database } from '@phosphor-icons/react/dist/csr/Database';
import { Robot } from '@phosphor-icons/react/dist/csr/Robot';
import { Camera } from '@phosphor-icons/react/dist/csr/Camera';
import { Envelope } from '@phosphor-icons/react/dist/csr/Envelope';
import { Book } from '@phosphor-icons/react/dist/csr/Book';
import { Scroll } from '@phosphor-icons/react/dist/csr/Scroll';
import { MapTrifold } from '@phosphor-icons/react/dist/csr/MapTrifold';
import { Flag } from '@phosphor-icons/react/dist/csr/Flag';
import { Crown } from '@phosphor-icons/react/dist/csr/Crown';
import { Sword } from '@phosphor-icons/react/dist/csr/Sword';
import { Shield } from '@phosphor-icons/react/dist/csr/Shield';
import { Gavel } from '@phosphor-icons/react/dist/csr/Gavel';
import { Megaphone } from '@phosphor-icons/react/dist/csr/Megaphone';
import { Handshake } from '@phosphor-icons/react/dist/csr/Handshake';
import { Anchor } from '@phosphor-icons/react/dist/csr/Anchor';
import { Compass } from '@phosphor-icons/react/dist/csr/Compass';
import { MusicNote } from '@phosphor-icons/react/dist/csr/MusicNote';
import { Guitar } from '@phosphor-icons/react/dist/csr/Guitar';
import { PianoKeys } from '@phosphor-icons/react/dist/csr/PianoKeys';
import { Palette } from '@phosphor-icons/react/dist/csr/Palette';
import { PaintBrush } from '@phosphor-icons/react/dist/csr/PaintBrush';
import { Umbrella } from '@phosphor-icons/react/dist/csr/Umbrella';
import { Recycle } from '@phosphor-icons/react/dist/csr/Recycle';
import { Trash } from '@phosphor-icons/react/dist/csr/Trash';
import { Door } from '@phosphor-icons/react/dist/csr/Door';
import { Sneaker } from '@phosphor-icons/react/dist/csr/Sneaker';
import { Chair } from '@phosphor-icons/react/dist/csr/Chair';
import { Bed } from '@phosphor-icons/react/dist/csr/Bed';

export const PICTURE: Record<Picture, Icon> = {
  sun: Sun, moon: Moon, star: Star, planet: Planet, earth: GlobeHemisphereWest, rocket: Rocket, cloud: Cloud,
  rain: CloudRain, snow: Snowflake, wind: Wind, fire: Fire, lightning: Lightning, water: Drop, waves: Waves,
  mountain: Mountains, rainbow: Rainbow, tree: Tree, leaf: Leaf, flower: Flower, plant: Plant, cactus: Cactus,
  seed: Acorn, grain: Grains, fish: Fish, bird: Bird, dog: Dog, cat: Cat, cow: Cow, horse: Horse, rabbit: Rabbit,
  butterfly: Butterfly, bug: Bug, egg: Egg, orange: Orange, carrot: Carrot, bread: Bread, pizza: Pizza,
  cookie: Cookie, cake: Cake, person: Person, runner: PersonSimpleRun, people: Users, student: Student, baby: Baby,
  heart: Heart, brain: Brain, eye: Eye, ear: Ear, hand: Hand, bone: Bone, tooth: Tooth, footprints: Footprints,
  virus: Virus, pill: Pill, syringe: Syringe, dna: Dna, atom: Atom, flask: Flask, testtube: TestTube,
  microscope: Microscope, magnet: Magnet, thermometer: Thermometer, bulb: Lightbulb, plug: Plug, gear: Gear,
  hammer: Hammer, scales: Scales, ruler: Ruler, cube: Cube, dice: DiceSix, sphere: Sphere, house: House, city: Buildings,
  factory: Factory, bridge: Bridge, wall: Wall, castle: CastleTurret, church: Church, mosque: Mosque,
  synagogue: Synagogue, tent: Tent, car: Car, truck: Truck, bus: Bus, train: Train, airplane: Airplane,
  bicycle: Bicycle, boat: Boat, tractor: Tractor, ball: SoccerBall, basketball: Basketball, balloon: Balloon,
  gift: Gift, coin: Coin, money: Money, bank: Bank, cart: ShoppingCart, clock: Clock, hourglass: Hourglass,
  calendar: Calendar, key: Key, lock: Lock, phone: DeviceMobile, laptop: Laptop, database: Database, robot: Robot,
  camera: Camera, letter: Envelope, book: Book, scroll: Scroll, map: MapTrifold, flag: Flag, crown: Crown,
  sword: Sword, shield: Shield, gavel: Gavel, megaphone: Megaphone, handshake: Handshake, anchor: Anchor,
  compass: Compass, music: MusicNote, guitar: Guitar, piano: PianoKeys, palette: Palette, brush: PaintBrush,
  umbrella: Umbrella, recycle: Recycle, trash: Trash, door: Door, chair: Chair, shoe: Sneaker, bed: Bed,
};
