import { useState } from 'react'

function App() {
  const [imageUrls, setImageUrls] = useState('')
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleExtractText = async () => {
    if (!imageUrls.trim()) {
      setError('Please enter at least one image URL')
      return
    }

    const urls = imageUrls.split('\n').filter(url => url.trim())
    if (urls.length === 0) {
      setError('Please enter at least one valid image URL')
      return
    }

    setIsLoading(true)
    setError('')
    setResults([])

    try {
      const apiKey = import.meta.env.VITE_OCR_API_KEY
      if (!apiKey) {
        throw new Error('OCR API key not found. Please check your environment variables.')
      }

      const newResults = []
      
      for (const url of urls) {
        try {
          const response = await fetch('https://api.ocr.space/parse/image', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
              apikey: apiKey,
              url: url.trim(),
              language: 'eng',
              isOverlayRequired: false,
              filetype: 'png',
              detectOrientation: true,
              scale: true,
            }),
          })

          const data = await response.json()
          
          if (data.IsErroredOnProcessing) {
            newResults.push({
              url: url.trim(),
              text: `Error: ${data.ErrorMessage || 'Failed to process image'}`,
              success: false
            })
          } else {
            newResults.push({
              url: url.trim(),
              text: data.ParsedResults?.[0]?.ParsedText || 'No text found',
              success: true
            })
          }
        } catch (err) {
          newResults.push({
            url: url.trim(),
            text: `Error: ${err.message}`,
            success: false
          })
        }
      }

      setResults(newResults)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const exportToCSV = () => {
    if (results.length === 0) return

    const csvContent = [
      'Image URL,Extracted Text',
      ...results.map(result => 
        `"${result.url}","${result.text.replace(/"/g, '""')}"`
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'ocr_results.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">OCR Web App</h1>
          <p className="text-gray-600">Extract text from images using OCR.Space API</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="mb-4">
            <label htmlFor="imageUrls" className="block text-sm font-medium text-gray-700 mb-2">
              Image URLs (one per line)
            </label>
            <textarea
              id="imageUrls"
              value={imageUrls}
              onChange={(e) => setImageUrls(e.target.value)}
              placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.png&#10;https://example.com/image3.jpg"
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <button
            onClick={handleExtractText}
            disabled={isLoading || !imageUrls.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200"
          >
            {isLoading ? 'Extracting...' : 'Extract Text'}
          </button>
        </div>

        {isLoading && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Processing images...</p>
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Results</h2>
              <button
                onClick={exportToCSV}
                className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200"
              >
                Export to CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Image
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Extracted Text
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {results.map((result, index) => (
                    <tr key={index} className={result.success ? '' : 'bg-red-50'}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <a
                          href={result.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline break-all"
                        >
                          {result.url}
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 whitespace-pre-wrap max-w-md">
                          {result.text}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
