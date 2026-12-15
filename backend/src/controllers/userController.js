import User from "../models/User.js";
import Post from "../models/Post.js";


// ================================
// TOP CONTRIBUTORS
// ================================

export const getTopContributors = async (req,res)=>{

  try{


    const users = await User.aggregate([

      {
        $lookup:{
          from:"posts",
          localField:"_id",
          foreignField:"author",
          as:"posts"
        }
      },


      {
        $addFields:{

          postCount:{
            $size:"$posts"
          }

        }
      },


      {
        $sort:{
          postCount:-1
        }
      },


      {
        $limit:5
      },


      {
        $project:{

          username:1,

          avatar:1,

          postCount:1

        }
      }


    ]);



    res.json(users);



  }
  catch(error){


    res.status(500).json({

      message:error.message

    });


  }


};