/** Unsplash photo helper — every id here has been checked to load. */
export const photo = (id: string, width = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=70`;

export const PHOTOS = {
  tropicalBeach: "1507525428034-b723cf961d3e",
  coconutBeach: "1506953823976-52e1fdc0149a",
  sunsetBeach: "1473116763249-2faaef81ccda",
  aerialBeach: "1505228395891-9a51e7e86bf6",
  mistyHills: "1500534314209-a25ddb2bd429",
  cloudHills: "1470071459604-3b5ec3a7fe05",
  forestBridge: "1447752875215-b2761acb3c5d",
  waterfall: "1433086966358-54859d0ed716",
  greenHills: "1501854140801-50d01698950b",
  alpineRange: "1506905925346-21bda4d32df4",
  lakeBoat: "1476514525535-07fb3b4ae5f1",
  valleyRoad: "1469474968028-56623f02e42e",
  mountainLake: "1501785888041-af3ef285b470",
  travelFlatlay: "1488646953014-85cb44e25828",
  paris: "1502602898657-3e91760cbb34",
  london: "1513635269975-59663e0ac1ad",
  tokyo: "1540959733332-eab4deabeeaf",
  bali: "1537996194471-e657df975ab4",
  dubai: "1512453979798-5ea266f8880c",
  santorini: "1570077188670-e3a8d69ac5ff",
  venice: "1523906834658-6e24ef2386f9",
  rome: "1552832230-c0197dd311b5",
  thailand: "1528181304800-259b08848526",
  snowPeak: "1464822759023-fed622ff2c3b",
  maldives: "1514282401047-d79a71a590e8",
  forest: "1441974231531-c6227db76b6e",
  tajMahal: "1524492412937-b28074a5d7da",
  hotelExterior: "1566073771259-6a8506099945",
  hotelLobby: "1542314831-068cd1dbfeeb",
  hotelPool: "1571896349842-33c89424de2d",
  resort: "1520250497591-112f2f40a3f4",
  resortPool: "1582719508461-905c673771fd",
  hotelRoom: "1551882547-ff40c63fe5fa",
} as const;

export const avatar = (gender: "men" | "women", n: number) =>
  `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;
