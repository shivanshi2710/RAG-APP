/**
 * Represents the home component for the chat window.
 */
const ChatWindowHome = () => {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="p-4 text-center text-4xl">
        Welcome to TailorTalk
      </div>

      {/* Sections Container */}
      <div className="flex flex-wrap justify-center gap-4 p-4">
        {/* Section 1 */}
        <div className="bg-gray-100 p-4 rounded-lg shadow-md w-full sm:w-1/3">
          <h2 className="text-xl font-semibold mb-2">Feed data from a webpage</h2>
        </div>

        {/* Section 2 */}
        <div className="bg-gray-100 p-4 rounded-lg shadow-md w-full sm:w-1/3">
          <h2 className="text-xl font-semibold mb-2">Schedule data feeding</h2>
        </div>

        {/* Section 3 */}
        <div className="bg-gray-100 p-4 rounded-lg shadow-md w-full sm:w-1/3">
          <h2 className="text-xl font-semibold mb-2">Feed data from local files</h2>
          <p>You can add your desired doc, txt, csv, or PDF files and ask any question to extract information from them.</p>
        </div>

        {/* Section 4 */}
        <div className="bg-gray-100 p-4 rounded-lg shadow-md w-full sm:w-1/3">
          <h2 className="text-xl font-semibold mb-2">See your knowledge graph</h2>
          <p>Once data is fed to the chat window, you can see the knowledge graph by clicking the top right icon and improve your prompts. Happy Prompting!</p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 text-center">
        Each chat window's data will be separate and not shared among them. You need to feed data to each window to get the desired output from our chat bot.
      </div>
    </div>
  );
};

export default ChatWindowHome;