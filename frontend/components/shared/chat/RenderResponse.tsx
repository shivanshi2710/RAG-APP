import React from "react";

const RenderResponse = ({ messageContent }: { messageContent: string }) => {
  const aisResponse = messageContent.split("lmi_response: ")[0];
  const lmiResponse = JSON.parse(
    messageContent.split("lmi_response: ")[1] || "[]"
  ) as any[];

  const lmiResponseHeaders =
    lmiResponse.length > 0 ? Object.keys(lmiResponse[0]) : [];

  return (
    <>
      {aisResponse}

      {/** Render the LMI response in tabular format */}
      {lmiResponse?.length ? lmiResponse.length === 1 ? (
        // Display single object in a vertical format
        <div className="container mx-auto px-2 py-4 overflow-hidden">
          <div className="border border-gray-300">
            <dl>
              {lmiResponseHeaders.map((header, index) => (
                <div
                  key={index}
                  className="bg-gray-50 px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="text-xs font-medium text-gray-500 capitalize">
                    {header.replace(/_/g, ' ')}
                  </dt>
                  <dd className="mt-1 text-xs text-gray-900 sm:mt-0 sm:col-span-2">
                    {header === 'posted_date'
                      ? new Date(lmiResponse[0][header]).toLocaleDateString()
                      : lmiResponse[0][header] || '-'}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ) : (
        <div className="container mx-auto px-2 py-4">
          {/* <h1 className="text-2xl font-bold mb-4">Job Postings</h1> */}
          <div className="overflow-x-auto">
            <table className="table-auto w-full border-collapse border border-gray-300 text-xs">
              <thead>
                <tr className="bg-gray-100">
                  {lmiResponseHeaders.map((header, index) => (
                    <th
                      key={index}
                      className="px-4 py-2 border border-gray-300 capitalize"
                    >
                      {header.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lmiResponse.map((data, rowIndex) => (
                  <tr key={rowIndex} className="bg-gray-50 hover:bg-gray-100">
                    {lmiResponseHeaders.map((header, colIndex) => (
                      <td
                        key={colIndex}
                        className="px-4 py-2 border border-gray-300"
                      >
                        {header === "posted_date"
                          ? new Date(data[header]).toLocaleDateString()
                          : data[header] || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <></>
      )}
    </>
  );
};

export default RenderResponse;