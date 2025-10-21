export default function ParcelCard({ parcel }) {
    return (
      <div className="bg-white shadow-md rounded-lg p-4 border border-gray-200">
        <h3 className="font-bold text-lg mb-2">Parcel ID: {parcel.parcelID}</h3>
        <p><span className="font-semibold">Coordinates:</span> {parcel.coordinates}</p>
        <p><span className="font-semibold">Area:</span> {parcel.area} m²</p>
        <p><span className="font-semibold">District:</span> {parcel.district}</p>
        <p>
          <span className="font-semibold">Owner:</span> {parcel.owner}
        </p>
        <p><span className="font-semibold">Deed Hash:</span> {parcel.deedHash.slice(0, 12)}...</p>
        <p><span className="font-semibold">Registered:</span> {new Date(parcel.timestamp * 1000).toLocaleString()}</p>
      </div>
    );
  }
  