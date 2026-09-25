export default function insertCommaBetweenNumber(element: number | string) {
  element = element.toString();

  let newArr = [];
  let arrElement = element.split("")
    arrElement.reverse()
    .forEach((item, index) => {
      if ((index + 1) % 3 === 0) {
        newArr.push(item);
        if (index + 1 !== arrElement.length) {
          newArr.push(",");
        }
      } else {
        newArr.push(item);
      }
    });

  return newArr.reverse().join("")
}
