import { createServerFn } from "@tanstack/react-start"

export const predictCategoryFn = createServerFn({ method: 'GET' })
  .inputValidator((data: { keyWords: string }) => data)
  .handler(async ({ data }) => {

    // const formatedQuery = q.regex()
    console.log('prediction')
    const response = await fetch(`http://localhost:3000/search?q=${data.keyWords}`)

    if (!response.ok) {
      return 'ALL' // 'ALL' mean dont filter by category
    }
    
    const resArr = await response.json()
    console.log(resArr['aiCategory'])
    return resArr['aiCategory']
  })
