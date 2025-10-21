export default function LandCard({ land }) {
    return (
      <div className="bg-white shadow-md rounded-lg p-4 border border-gray-200">
        <h3 className="font-bold text-lg mb-2">Land ID: {land.id}</h3>
        <p><span className="font-semibold">Owner:</span> {land.owner}</p>
        <p><span className="font-semibold">Location:</span> {land.location}</p>
        <p><span className="font-semibold">Area:</span> {land.area} m²</p>
        <p>
          <span className="font-semibold">For Sale:</span>{" "}
          {land.isForSale ? "Yes" : "No"}
        </p>
      </div>
    );
  }
  