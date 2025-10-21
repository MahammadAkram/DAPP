export default function OwnershipTransferCard({ transfer }) {
    const { parcelID, seller, buyer, terms, sellerApproval, buyerApproval, registrarApproval } = transfer;
  
    const getStatus = () => {
      if (sellerApproval && buyerApproval && registrarApproval) return "Approved ✅";
      if (!sellerApproval && !buyerApproval && !registrarApproval) return "Pending ⏳";
      return "In Progress ⚡";
    };
  
    return (
      <div className="bg-white shadow-md rounded-lg p-4 border border-gray-200">
        <h3 className="font-bold text-lg mb-2">Parcel ID: {parcelID}</h3>
        <p><span className="font-semibold">Seller:</span> {seller}</p>
        <p><span className="font-semibold">Buyer:</span> {buyer}</p>
        <p><span className="font-semibold">Terms:</span> {terms}</p>
        <p><span className="font-semibold">Status:</span> {getStatus()}</p>
  
        <div className="mt-2 flex gap-2">
          <button className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">
            Approve as Seller
          </button>
          <button className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
            Approve as Buyer
          </button>
          <button className="px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-600">
            Approve as Registrar
          </button>
        </div>
      </div>
    );
  }
  